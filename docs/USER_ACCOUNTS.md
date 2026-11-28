# User accounts — setup & architecture

Accounts are powered by **Supabase** (Postgres + Auth, free plan) connected through the
Vercel Marketplace. The site is still a static Vite SPA: the browser talks to Supabase
directly and **Row Level Security** decides what each user can read or write.

Without Supabase variables the portal runs exactly as before (guest mode only).

## Roles

| Role | Can do |
|---|---|
| `student` (default) | Play, sync progress, see **Mi progreso**, edit **Mi perfil** |
| `teacher` | Everything above + **Panel docente** with the students an admin assigned |
| `admin` | Everything + **Administración**: change roles, assign students to teachers, view any student's report |

Teachers register like everybody else; an admin then switches their role.

## One-time setup

1. **Create the database** — Vercel dashboard → project → *Storage* → *Create Database* →
   **Supabase** (free plan) → connect it to the project for all environments. This injects
   `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_URL`,
   `SUPABASE_ANON_KEY`, … (`vite.config.js` exposes the `NEXT_PUBLIC_*` ones to the app.)
2. **Create the schema** — Supabase dashboard → *SQL Editor* → paste and run
   [`supabase/migrations/20261128000000_user_accounts.sql`](../supabase/migrations/20261128000000_user_accounts.sql).
3. **URLs** — Supabase → *Authentication* → *URL Configuration*:
   - Site URL: `https://<your-production-domain>`
   - Redirect URLs: `https://<your-production-domain>/**`, `http://localhost:5173/**`,
     and for preview deployments `https://*-<your-vercel-team>.vercel.app/**`
4. **Google sign-in**
   1. Google Cloud Console → *APIs & Services* → *OAuth consent screen*: External, app name
      “Aprender Jugando”, support e-mail, publish the app.
   2. *Credentials* → *Create credentials* → *OAuth client ID* → Web application.
      Authorized redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback`
      (shown in Supabase → Authentication → Providers → Google).
   3. Paste the Client ID / Secret in Supabase → *Authentication* → *Providers* → *Google* → enable.
5. **E-mail** — Supabase's built-in mailer has a very low hourly limit and is meant for
   testing. The site has no own domain yet, so it sends through **Gmail SMTP** (free, ~500/day):
   - Google account → Security → 2-Step Verification on → *App passwords* → create one.
   - Supabase → *Authentication* → *Emails* → *SMTP Settings* → enable custom SMTP:
     host `smtp.gmail.com`, port `465`, username = the Gmail address, password = the app
     password, sender = the same Gmail address, sender name `Aprender Jugando`.
   - Paste the Spanish templates from [`supabase/templates/`](../supabase/templates/) (subject
     is in the comment at the top of each file).
   - With your own domain later, switch to Resend/Brevo for a `no-reply@` sender.
6. **Redeploy** on Vercel so the build picks up the variables.
7. **Make yourself admin** — sign in once, then in the SQL editor:
   ```sql
   update public.profiles set role = 'admin' where email = 'you@example.com';
   ```
8. *(Optional)* add a `CRON_SECRET` env var in Vercel; the keep-alive endpoint then only
   answers Vercel Cron.

### Local development

```bash
vercel env pull .env.local     # or create it by hand:
# VITE_SUPABASE_URL=https://<project-ref>.supabase.co
# VITE_SUPABASE_ANON_KEY=<anon / publishable key>
npm run dev
```

`.env.local` is git-ignored. Never put the `service_role` key in a `VITE_`/`NEXT_PUBLIC_` variable.

## Free-plan limits to keep in mind

- 500 MB database, 50,000 monthly active users, 5 GB egress — far above what this portal needs.
- **Free projects pause after 7 days without activity.** `api/keepalive.js` + the daily cron
  in `vercel.json` call `public.keepalive()` so that never happens (e.g. during holidays).

## Children, e-mails and Google accounts

- Each Supabase account needs a **unique e-mail**. Siblings sharing the family mailbox can use
  plus-addressing (`familia+sofia@gmail.com`, `familia+juan@gmail.com`) with e-mail + password.
- With Google sign-in, **one Google account = one portal user**. If siblings sign in with the
  same parent Google account they share one profile; give each child their own Google
  account (Family Link) or use e-mail + password.
- Profile fields are all optional. Only the user, their assigned teachers and admins can read them.

## How it works

| Piece | File |
|---|---|
| Supabase client (null when not configured) | `src/lib/supabase.js` |
| Session, profile, sign-in/up/out | `src/context/AuthContext.jsx`, `src/hooks/useAuth.js` |
| Name + total score API used by games (guest or user) | `src/context/UserContext.jsx` |
| localStorage ⇄ `game_progress` sync | `src/hooks/useSyncedState.js` |
| Per-game history (`game_sessions`) | `src/hooks/useGameTracker.js`, `src/lib/progressStore.js` |
| Guest banner, post-game nudge, guest-progress import | `src/components/AccountNotices.jsx`, `src/lib/guestImport.js` |
| Dashboards | `src/components/progress/*`, `src/pages/{MyProgress,TeacherDashboard,StudentReport,Admin}Page.jsx` |

### Adding tracking to a new game

```js
import { useGameTracker } from '../../hooks/useGameTracker'

const track = useGameTracker()
// when a game/activity ends:
track({ gameId: 'my-game', activity: 'level-2', score, correct, total, stars, startedAt })
```

For state that should follow the user across devices (unlocked levels, settings), use
`useSyncedState({ gameId, localKey, userId, … })` instead of raw `localStorage`.
