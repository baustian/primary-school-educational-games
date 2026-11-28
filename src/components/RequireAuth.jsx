import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { Page } from './AccountUI'

/** Guards a route: signed-in users only, optionally limited to some roles. */
export default function RequireAuth({ roles, children }) {
  const { isCloudEnabled, loading, user, role } = useAuth()
  const location = useLocation()

  if (!isCloudEnabled) {
    return (
      <Page title="Cuentas no disponibles">
        <p className="font-nunito text-gray-700">
          El registro de usuarios todavía no está configurado en este sitio. Podés seguir jugando como invitado.
        </p>
      </Page>
    )
  }
  if (loading) return <p className="text-center text-gray-500 font-nunito py-16">Cargando…</p>
  if (!user) return <Navigate to={`/ingresar?volver=${encodeURIComponent(location.pathname)}`} replace />
  if (roles && !roles.includes(role)) {
    return (
      <Page title="Sin acceso">
        <p className="font-nunito text-gray-700 mb-4">Esta sección es solo para {roles.includes('teacher') ? 'docentes' : 'administradores'}.</p>
        <Link to="/" className="text-teal-700 underline font-nunito">
          Volver al inicio
        </Link>
      </Page>
    )
  }
  return children
}
