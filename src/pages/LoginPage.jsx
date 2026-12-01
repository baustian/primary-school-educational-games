import { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { authErrorMessage } from '../lib/authErrors'
import { Alert, Card, Field, GoogleButton, Page, PrimaryButton, TextInput } from '../components/AccountUI'

// Only allow in-site paths as redirect targets.
const safePath = (path) => (path && path.startsWith('/') && !path.startsWith('//') ? path : '/')

// The mode lives in the URL (?modo=...) so links to /ingresar (e.g. the header's "Ingresar")
// switch the form even while this page is already mounted.
const MODE_PARAMS = { register: 'registro', forgot: 'recuperar' }
const modeFromParam = (value) => Object.keys(MODE_PARAMS).find((m) => MODE_PARAMS[m] === value) ?? 'login'

export default function LoginPage() {
  const auth = useAuth()
  const [params, setParams] = useSearchParams()
  const back = safePath(params.get('volver'))
  const mode = modeFromParam(params.get('modo')) // login | register | forgot
  const setMode = (next) =>
    setParams(
      (prev) => {
        const p = new URLSearchParams(prev)
        if (MODE_PARAMS[next]) p.set('modo', MODE_PARAMS[next])
        else p.delete('modo')
        return p
      },
      { replace: true },
    )
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  if (!auth.isCloudEnabled) {
    return (
      <Page title="Cuentas no disponibles">
        <p className="font-nunito text-gray-700">Todavía no se pueden crear cuentas. Podés seguir jugando como invitado.</p>
      </Page>
    )
  }
  if (auth.user && !busy) return <Navigate to={back} replace />

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))
  const switchMode = (next) => {
    setMode(next)
    setError('')
    setNotice('')
  }

  const run = async (fn) => {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await fn()
    } catch (e) {
      setError(authErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const google = () => run(() => auth.signInWithGoogle(back))

  const submit = (e) => {
    e.preventDefault()
    const email = form.email.trim()
    if (mode === 'login') return run(() => auth.signInWithPassword(email, form.password))
    if (mode === 'forgot') {
      return run(async () => {
        await auth.sendPasswordReset(email)
        setNotice('Te mandamos un correo con un enlace para crear una contraseña nueva.')
      })
    }
    if (form.password !== form.confirm) return setError('Las contraseñas no coinciden.')
    if (form.password.length < 6) return setError('La contraseña tiene que tener al menos 6 caracteres.')
    return run(async () => {
      const needsConfirmation = await auth.signUp({ email, password: form.password, displayName: form.name.trim() })
      if (needsConfirmation) {
        setNotice('¡Listo! Te mandamos un correo para confirmar la cuenta. Abrí el enlace y después ingresá.')
        setMode('login')
      }
    })
  }

  const titles = {
    login: ['Ingresar', 'Guardá tu progreso y miralo desde cualquier dispositivo.'],
    register: ['Crear cuenta', 'Es gratis. Un adulto puede ayudarte a completarlo.'],
    forgot: ['¿Olvidaste la contraseña?', 'Escribí tu correo y te mandamos un enlace.'],
  }

  return (
    <Page title={titles[mode][0]} subtitle={titles[mode][1]}>
      <Card className="space-y-5">
        {mode !== 'forgot' && (
          <>
            <GoogleButton onClick={google} disabled={busy}>
              {mode === 'register' ? 'Registrarme con Google' : 'Ingresar con Google'}
            </GoogleButton>
            <div className="flex items-center gap-3 text-gray-400 text-sm font-nunito">
              <span className="flex-1 h-px bg-gray-200" />o con tu correo<span className="flex-1 h-px bg-gray-200" />
            </div>
          </>
        )}

        {error && <Alert>{error}</Alert>}
        {notice && <Alert tone="success">{notice}</Alert>}

        <form onSubmit={submit} className="space-y-4">
          {mode === 'register' && (
            <Field label="¿Cómo te llamás?" hint="Es el nombre que vas a ver en los juegos.">
              <TextInput value={form.name} onChange={set('name')} required maxLength={60} autoComplete="given-name" />
            </Field>
          )}
          <Field
            label="Correo electrónico"
            hint={
              mode === 'register'
                ? '¿Hermanos con el mismo correo? Usá por ejemplo familia+sofia@gmail.com y familia+juan@gmail.com: los mails llegan igual.'
                : undefined
            }
          >
            <TextInput type="email" value={form.email} onChange={set('email')} required autoComplete="email" />
          </Field>
          {mode !== 'forgot' && (
            <Field label="Contraseña">
              <TextInput
                type="password"
                value={form.password}
                onChange={set('password')}
                required
                minLength={6}
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
              />
            </Field>
          )}
          {mode === 'register' && (
            <Field label="Repetí la contraseña">
              <TextInput type="password" value={form.confirm} onChange={set('confirm')} required autoComplete="new-password" />
            </Field>
          )}
          <PrimaryButton type="submit" disabled={busy}>
            {busy ? 'Un momento…' : mode === 'login' ? 'Ingresar' : mode === 'register' ? 'Crear cuenta' : 'Enviar enlace'}
          </PrimaryButton>
        </form>

        <div className="text-center space-y-2 text-sm font-nunito">
          {mode === 'login' && (
            <>
              <p>
                ¿No tenés cuenta?{' '}
                <button type="button" className="text-teal-700 font-bold underline" onClick={() => switchMode('register')}>
                  Crear una
                </button>
              </p>
              <button type="button" className="text-gray-600 underline" onClick={() => switchMode('forgot')}>
                Olvidé mi contraseña
              </button>
            </>
          )}
          {mode !== 'login' && (
            <p>
              ¿Ya tenés cuenta?{' '}
              <button type="button" className="text-teal-700 font-bold underline" onClick={() => switchMode('login')}>
                Ingresar
              </button>
            </p>
          )}
          <p>
            <Link to="/" className="text-gray-500 underline">
              Seguir jugando como invitado
            </Link>
          </p>
        </div>

        {mode === 'register' && (
          <p className="text-xs text-gray-500 font-nunito border-t pt-4">
            👨‍👩‍👧 Si sos menor de edad, pedile a un adulto responsable que te ayude a crear la cuenta. Solo guardamos tu
            progreso en los juegos y los datos que elijas completar en tu perfil; los ven vos, tus docentes asignados y el
            administrador del sitio (<Link to="/privacidad" className="underline">política de privacidad</Link>). ¿Sos
            docente? Creá tu cuenta y pedile al administrador que te habilite como docente.
          </p>
        )}
      </Card>
    </Page>
  )
}
