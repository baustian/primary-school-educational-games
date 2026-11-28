import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { supabase } from '../lib/supabase'
import { Alert, Card, Field, Page, PrimaryButton, Select, TextInput } from '../components/AccountUI'
import {
  ageFrom,
  ARGENTINE_PROVINCES,
  COUNTRIES,
  fullName,
  GRADES,
  GUARDIAN_RELATIONSHIPS,
  ROLE_LABELS,
  SHIFTS,
} from '../data/profileOptions'

const FIELDS = [
  'display_name',
  'first_name',
  'last_name',
  'birth_date',
  'country',
  'state',
  'city',
  'school_name',
  'school_grade',
  'school_division',
  'school_shift',
  'guardian_name',
  'guardian_relationship',
  'subject',
]

const toForm = (profile) => Object.fromEntries(FIELDS.map((f) => [f, profile?.[f] ?? '']))
// Empty strings become NULL so optional columns stay clean.
const toRow = (form) => Object.fromEntries(FIELDS.map((f) => [f, form[f]?.toString().trim() || null]))

function Section({ title, children }) {
  return (
    <fieldset className="space-y-4">
      <legend className="text-lg font-extrabold text-teal-700 font-nunito mb-2">{title}</legend>
      <div className="grid sm:grid-cols-2 gap-4">{children}</div>
    </fieldset>
  )
}

function MyTeachers({ userId }) {
  const [teachers, setTeachers] = useState(null)
  useEffect(() => {
    let cancelled = false
    supabase
      .from('teacher_students')
      .select('teacher:profiles!teacher_students_teacher_id_fkey(id, display_name, first_name, last_name, email, subject, school_name)')
      .eq('student_id', userId)
      .then(({ data }) => !cancelled && setTeachers((data || []).map((r) => r.teacher).filter(Boolean)))
    return () => {
      cancelled = true
    }
  }, [userId])

  if (!teachers?.length) return null
  return (
    <Card className="mt-6">
      <h2 className="text-lg font-extrabold text-teal-700 font-nunito mb-2">Tus docentes</h2>
      <ul className="space-y-1 font-nunito text-gray-800">
        {teachers.map((t) => (
          <li key={t.id}>
            👩‍🏫 <strong>{fullName(t)}</strong>
            {t.subject && <span className="text-gray-600"> · {t.subject}</span>}
            {t.school_name && <span className="text-gray-600"> · {t.school_name}</span>}
          </li>
        ))}
      </ul>
      <p className="text-xs text-gray-500 font-nunito mt-2">Pueden ver tu progreso en los juegos.</p>
    </Card>
  )
}

export default function ProfilePage() {
  const { user, profile, role, updateProfile } = useAuth()
  const [form, setForm] = useState(() => toForm(profile))
  const [status, setStatus] = useState(null) // { tone, text }
  const [busy, setBusy] = useState(false)

  // The profile can arrive after the first render.
  const profileId = profile?.id
  useEffect(() => {
    if (profileId) setForm(toForm(profile))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileId])

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))
  const isTeacher = role === 'teacher' || role === 'admin'
  const age = ageFrom(form.birth_date)
  const today = new Date().toISOString().slice(0, 10)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setStatus(null)
    try {
      await updateProfile(toRow(form))
      setStatus({ tone: 'success', text: '¡Perfil guardado!' })
    } catch {
      setStatus({ tone: 'error', text: 'No se pudo guardar. Probá de nuevo.' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <Page title="Mi perfil" subtitle="Todos los datos son opcionales. Nos ayudan a armar mejores juegos y reportes.">
      <Card>
        <div className="flex items-center gap-4 mb-6">
          {profile?.avatar_url ? (
            <img src={profile.avatar_url} alt="" className="w-16 h-16 rounded-full border-4 border-teal-600" referrerPolicy="no-referrer" />
          ) : (
            <div className="w-16 h-16 rounded-full bg-teal-100 flex items-center justify-center text-3xl">👤</div>
          )}
          <div className="font-nunito">
            <p className="font-extrabold text-xl text-gray-900">{form.display_name || fullName(profile)}</p>
            <p className="text-sm text-gray-600">{user?.email}</p>
            <span className="inline-block mt-1 text-xs font-bold bg-teal-100 text-teal-800 rounded-full px-2 py-0.5">
              {ROLE_LABELS[role] || role}
            </span>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-8">
          <Section title="Sobre vos">
            <Field label="Nombre para mostrar" hint="Así te saludan los juegos.">
              <TextInput value={form.display_name} onChange={set('display_name')} maxLength={60} />
            </Field>
            <Field label="Fecha de nacimiento" hint={age != null ? `${age} años` : undefined}>
              <TextInput type="date" value={form.birth_date} onChange={set('birth_date')} max={today} min="1900-01-01" />
            </Field>
            <Field label="Nombre">
              <TextInput value={form.first_name} onChange={set('first_name')} maxLength={60} autoComplete="given-name" />
            </Field>
            <Field label="Apellido">
              <TextInput value={form.last_name} onChange={set('last_name')} maxLength={60} autoComplete="family-name" />
            </Field>
          </Section>

          <Section title="Dónde vivís">
            <Field label="País">
              <Select options={COUNTRIES} value={form.country} onChange={set('country')} />
            </Field>
            <Field label="Provincia / estado">
              {form.country === 'Argentina' ? (
                <Select options={ARGENTINE_PROVINCES} value={form.state} onChange={set('state')} />
              ) : (
                <TextInput value={form.state} onChange={set('state')} maxLength={80} />
              )}
            </Field>
            <Field label="Ciudad / localidad">
              <TextInput value={form.city} onChange={set('city')} maxLength={80} />
            </Field>
          </Section>

          <Section title="Escuela">
            <Field label="Nombre de la escuela">
              <TextInput value={form.school_name} onChange={set('school_name')} maxLength={120} />
            </Field>
            {isTeacher ? (
              <Field label="Materia o área" hint="Por ejemplo: Prácticas del Lenguaje, Inglés.">
                <TextInput value={form.subject} onChange={set('subject')} maxLength={80} />
              </Field>
            ) : (
              <Field label="Grado">
                <Select options={GRADES} value={form.school_grade} onChange={set('school_grade')} />
              </Field>
            )}
            <Field label={isTeacher ? 'Grados / divisiones a cargo' : 'División o sección'} hint={isTeacher ? 'Por ejemplo: 1° A y 1° B' : 'Por ejemplo: A'}>
              <TextInput value={form.school_division} onChange={set('school_division')} maxLength={40} />
            </Field>
            <Field label="Turno">
              <Select options={SHIFTS} value={form.school_shift} onChange={set('school_shift')} />
            </Field>
          </Section>

          {!isTeacher && (
            <Section title="Adulto responsable">
              <Field label="Nombre del adulto" hint="Útil si la cuenta usa el correo de la familia.">
                <TextInput value={form.guardian_name} onChange={set('guardian_name')} maxLength={80} />
              </Field>
              <Field label="Relación">
                <Select options={GUARDIAN_RELATIONSHIPS} value={form.guardian_relationship} onChange={set('guardian_relationship')} />
              </Field>
            </Section>
          )}

          {status && <Alert tone={status.tone}>{status.text}</Alert>}
          <PrimaryButton type="submit" disabled={busy}>
            {busy ? 'Guardando…' : 'Guardar perfil'}
          </PrimaryButton>
          <p className="text-xs text-gray-500 font-nunito">
            🔒 Tus datos solo los ven vos, tus docentes asignados y el administrador del sitio. No se comparten con nadie más.
          </p>
        </form>
      </Card>

      {user && role === 'student' && <MyTeachers userId={user.id} />}
    </Page>
  )
}
