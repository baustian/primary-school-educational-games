-- =============================================================================
-- Aprender Jugando — user accounts, teacher assignments and game progress.
--
-- Run once in the Supabase SQL editor (or `supabase db push`).
-- Roles:
--   student  default for everybody who registers
--   teacher  sees the progress of the students an admin assigned to them
--   admin    manages roles and teacher ↔ student assignments
-- Promote yourself to admin after your first login:
--   update public.profiles set role = 'admin' where email = 'you@example.com';
-- =============================================================================

create type public.user_role as enum ('student', 'teacher', 'admin');

-- -----------------------------------------------------------------------------
-- Profiles: one row per auth user. Everything except id/role is optional.
-- -----------------------------------------------------------------------------
create table public.profiles (
  id                    uuid primary key references auth.users (id) on delete cascade,
  email                 text,
  role                  public.user_role not null default 'student',
  display_name          text,
  first_name            text,
  last_name             text,
  avatar_url            text,
  birth_date            date,
  country               text,
  state                 text,          -- provincia / estado
  city                  text,
  school_name           text,
  school_grade          text,          -- '1° grado', 'Sala de 5', …
  school_division       text,          -- sección / división: 'A', 'B', …
  school_shift          text check (school_shift in ('mañana', 'tarde', 'jornada completa', 'vespertino')),
  guardian_name         text,          -- adulto responsable (los chicos suelen usar el mail de la familia)
  guardian_relationship text,
  subject               text,          -- para docentes: materia o área
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- Teacher ↔ student assignments (managed by admins only).
-- -----------------------------------------------------------------------------
create table public.teacher_students (
  teacher_id  uuid not null references public.profiles (id) on delete cascade,
  student_id  uuid not null references public.profiles (id) on delete cascade,
  assigned_by uuid references public.profiles (id) on delete set null,
  created_at  timestamptz not null default now(),
  primary key (teacher_id, student_id),
  check (teacher_id <> student_id)
);
create index teacher_students_student_idx on public.teacher_students (student_id);

-- -----------------------------------------------------------------------------
-- Current per-game state (stars, settings, mistakes…), synced from the browser.
-- -----------------------------------------------------------------------------
create table public.game_progress (
  user_id    uuid not null references public.profiles (id) on delete cascade,
  game_id    text not null,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, game_id)
);

-- -----------------------------------------------------------------------------
-- One row per finished game / activity: the history behind every dashboard.
-- The id is generated in the browser so retries and guest imports are idempotent.
-- -----------------------------------------------------------------------------
create table public.game_sessions (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references public.profiles (id) on delete cascade,
  game_id          text not null,
  activity         text,
  score            integer,
  correct          integer,
  total            integer,
  stars            smallint check (stars between 0 and 3),
  duration_seconds integer check (duration_seconds >= 0),
  details          jsonb,
  played_at        timestamptz not null default now()
);
create index game_sessions_user_played_idx on public.game_sessions (user_id, played_at desc);

-- -----------------------------------------------------------------------------
-- Helper functions (security definer so RLS policies can call them cheaply).
-- -----------------------------------------------------------------------------
create function public.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create function public.is_teacher_of(student uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.teacher_students
    where teacher_id = auth.uid() and student_id = student
  );
$$;

create function public.is_my_teacher(teacher uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.teacher_students
    where student_id = auth.uid() and teacher_id = teacher
  );
$$;

-- Called daily by the Vercel cron (/api/keepalive) so the free project never pauses.
create function public.keepalive()
returns timestamptz
language sql stable security definer set search_path = ''
as $$ select now(); $$;
grant execute on function public.keepalive() to anon, authenticated;

-- -----------------------------------------------------------------------------
-- Triggers
-- -----------------------------------------------------------------------------

-- Create the profile when somebody signs up (email or Google).
create function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email, display_name, avatar_url, first_name, last_name)
  values (
    new.id,
    new.email,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'display_name', ''),
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      nullif(new.raw_user_meta_data ->> 'name', ''),
      split_part(new.email, '@', 1)
    ),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture'),
    new.raw_user_meta_data ->> 'given_name',
    new.raw_user_meta_data ->> 'family_name'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Keep profiles.email in sync when the user changes it.
create function public.handle_user_email_change()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  update public.profiles set email = new.email where id = new.id;
  return new;
end;
$$;

create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row execute function public.handle_user_email_change();

-- Only admins may change roles or e-mails; everybody gets updated_at for free.
-- (auth.uid() is null in the SQL editor / service role, so bootstrapping works.)
create function public.protect_profile_fields()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.role is distinct from old.role then
      raise exception 'Only an administrator can change roles';
    end if;
    new.email := old.email;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_protect_fields
  before update on public.profiles
  for each row execute function public.protect_profile_fields();

-- Assignments must link a teacher (or admin) with a student.
create function public.validate_teacher_student()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.profiles where id = new.teacher_id and role in ('teacher', 'admin')) then
    raise exception 'The assigned teacher must have the teacher role';
  end if;
  if not exists (select 1 from public.profiles where id = new.student_id and role = 'student') then
    raise exception 'Only students can be assigned to a teacher';
  end if;
  new.assigned_by := coalesce(new.assigned_by, auth.uid());
  return new;
end;
$$;

create trigger teacher_students_validate
  before insert or update on public.teacher_students
  for each row execute function public.validate_teacher_student();

-- -----------------------------------------------------------------------------
-- Row Level Security
-- -----------------------------------------------------------------------------
alter table public.profiles         enable row level security;
alter table public.teacher_students enable row level security;
alter table public.game_progress    enable row level security;
alter table public.game_sessions    enable row level security;

-- profiles
create policy "profiles: read own, assigned, or as admin" on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_admin() or public.is_teacher_of(id) or public.is_my_teacher(id));

create policy "profiles: update own or as admin" on public.profiles
  for update to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

create policy "profiles: admins delete" on public.profiles
  for delete to authenticated
  using (public.is_admin());

-- teacher_students
create policy "assignments: read own or as admin" on public.teacher_students
  for select to authenticated
  using (teacher_id = auth.uid() or student_id = auth.uid() or public.is_admin());

create policy "assignments: admins insert" on public.teacher_students
  for insert to authenticated
  with check (public.is_admin());

create policy "assignments: admins delete" on public.teacher_students
  for delete to authenticated
  using (public.is_admin());

-- game_progress
create policy "progress: read own, assigned, or as admin" on public.game_progress
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin() or public.is_teacher_of(user_id));

create policy "progress: insert own" on public.game_progress
  for insert to authenticated
  with check (user_id = auth.uid());

create policy "progress: update own" on public.game_progress
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "progress: delete own" on public.game_progress
  for delete to authenticated
  using (user_id = auth.uid());

-- game_sessions
create policy "sessions: read own, assigned, or as admin" on public.game_sessions
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin() or public.is_teacher_of(user_id));

create policy "sessions: insert own" on public.game_sessions
  for insert to authenticated
  with check (user_id = auth.uid());

create policy "sessions: admins delete" on public.game_sessions
  for delete to authenticated
  using (public.is_admin());

-- Backfill profiles for users created before this migration ran.
insert into public.profiles (id, email, display_name)
select id, email, split_part(email, '@', 1) from auth.users
on conflict (id) do nothing;
