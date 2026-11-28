import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { authErrorMessage } from '../lib/authErrors'
import { Alert, Card, Field, Page, PrimaryButton, TextInput } from '../components/AccountUI'

export default function ResetPasswordPage() {
  const { user, loading, updatePassword } = useAuth()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  if (loading) return <p className="text-center text-gray-500 font-nunito py-16">Cargando…</p>

  if (!user) {
    return (
      <Page title="Enlace vencido">
        <Card className="space-y-4">
          <p className="font-nunito text-gray-700">El enlace ya no es válido. Pedí uno nuevo desde “Olvidé mi contraseña”.</p>
          <Link to="/ingresar" className="text-teal-700 font-bold underline font-nunito">
            Ir a ingresar
          </Link>
        </Card>
      </Page>
    )
  }

  const submit = async (e) => {
    e.preventDefault()
    if (password !== confirm) return setError('Las contraseñas no coinciden.')
    setBusy(true)
    setError('')
    try {
      await updatePassword(password)
      setDone(true)
    } catch (err) {
      setError(authErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Page title="Nueva contraseña">
      <Card>
        {done ? (
          <div className="space-y-4">
            <Alert tone="success">¡Listo! Ya podés usar tu nueva contraseña.</Alert>
            <Link to="/" className="text-teal-700 font-bold underline font-nunito">
              Ir a los juegos
            </Link>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            {error && <Alert>{error}</Alert>}
            <Field label="Contraseña nueva">
              <TextInput type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} autoComplete="new-password" />
            </Field>
            <Field label="Repetila">
              <TextInput type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required autoComplete="new-password" />
            </Field>
            <PrimaryButton type="submit" disabled={busy}>
              {busy ? 'Guardando…' : 'Guardar contraseña'}
            </PrimaryButton>
          </form>
        )}
      </Card>
    </Page>
  )
}
