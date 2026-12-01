import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { flushPendingSessions, GUEST_SESSION_EVENT } from '../lib/progressStore'
import { dismissGuestImport, guestDataSummary, importGuestData } from '../lib/guestImport'

const BANNER_DISMISSED = 'guestBannerDismissed'
const ACCOUNT_PAGES = ['/ingresar', '/restablecer-clave']

const readSession = (key) => {
  try {
    return sessionStorage.getItem(key)
  } catch {
    return null
  }
}

/** Reminds guests to register: a banner (dismissible per visit) and a nudge after each game. */
function GuestNotices() {
  const location = useLocation()
  const [bannerHidden, setBannerHidden] = useState(() => Boolean(readSession(BANNER_DISMISSED)))
  const [toast, setToast] = useState(false)

  useEffect(() => {
    let timer
    const onSession = () => {
      setToast(true)
      clearTimeout(timer)
      timer = setTimeout(() => setToast(false), 9000)
    }
    window.addEventListener(GUEST_SESSION_EVENT, onSession)
    return () => {
      window.removeEventListener(GUEST_SESSION_EVENT, onSession)
      clearTimeout(timer)
    }
  }, [])

  if (ACCOUNT_PAGES.includes(location.pathname)) return null
  const back = encodeURIComponent(location.pathname)

  const hideBanner = () => {
    setBannerHidden(true)
    try {
      sessionStorage.setItem(BANNER_DISMISSED, '1')
    } catch {
      // ignore
    }
  }

  return (
    <>
      {!bannerHidden && (
        <div className="bg-yellow-100 border-b-2 border-yellow-300" role="status">
          <div className="max-w-7xl mx-auto px-4 py-2.5 flex flex-wrap items-center gap-x-4 gap-y-2 font-nunito text-sm">
            <p className="flex-1 min-w-[14rem] text-yellow-900">
              👋 <strong>Estás jugando como invitado.</strong> Tu progreso solo queda en este dispositivo. ¡Registrate para
              guardarlo y ver cómo vas mejorando!
            </p>
            <div className="flex items-center gap-2">
              <Link
                to={`/ingresar?modo=registro&volver=${back}`}
                className="bg-red-600 hover:bg-red-700 text-white font-bold px-3 py-1.5 rounded-lg whitespace-nowrap"
              >
                Crear cuenta
              </Link>
              <Link to={`/ingresar?volver=${back}`} className="text-yellow-900 font-bold underline whitespace-nowrap">
                Ingresar
              </Link>
              <button type="button" onClick={hideBanner} aria-label="Cerrar aviso" className="text-yellow-800 hover:text-yellow-950 text-lg px-1">
                ✕
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:right-4 sm:max-w-sm z-40 bg-white border-4 border-teal-600 rounded-2xl shadow-2xl p-4 font-nunito" role="status">
          <button type="button" onClick={() => setToast(false)} aria-label="Cerrar" className="absolute top-2 right-3 text-gray-400 hover:text-gray-600">
            ✕
          </button>
          <p className="font-extrabold text-gray-900 pr-6">🎉 ¡Muy bien jugado!</p>
          <p className="text-sm text-gray-700 mt-1">
            Si te registrás, guardamos esta partida y podés ver tu progreso desde cualquier dispositivo.
          </p>
          <Link
            to={`/ingresar?modo=registro&volver=${back}`}
            onClick={() => setToast(false)}
            className="inline-block mt-3 bg-red-600 hover:bg-red-700 text-white font-bold px-4 py-2 rounded-xl text-sm"
          >
            Registrarme
          </Link>
        </div>
      )}
    </>
  )
}

/** After logging in on a device with guest progress, offer to move it into the account. */
function GuestImportPrompt({ userId }) {
  const [summary, setSummary] = useState(() => guestDataSummary(userId))
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  if (!summary) return null

  const accept = async () => {
    setBusy(true)
    setFailed(false)
    try {
      await importGuestData(userId)
      // Reload so every game picks up the merged progress from the cloud.
      window.location.reload()
    } catch {
      setFailed(true)
      setBusy(false)
    }
  }

  const decline = () => {
    dismissGuestImport(userId)
    setSummary(null)
  }

  const parts = [
    summary.sessions ? `${summary.sessions} partida${summary.sessions === 1 ? '' : 's'}` : null,
    summary.totalScore ? `${summary.totalScore} puntos` : null,
    summary.hasEnglish ? 'avances en Hello English!' : null,
    summary.hasFactory ? 'avances en Fábrica de Palabras' : null,
    summary.hasMath ? 'avances en Cohete de Cuentas' : null,
  ].filter(Boolean)

  return (
    <div className="bg-teal-50 border-b-2 border-teal-300" role="status">
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center gap-x-4 gap-y-2 font-nunito text-sm">
        <p className="flex-1 min-w-[14rem] text-teal-900">
          💾 En este dispositivo hay progreso jugado como invitado ({parts.join(', ')}). ¿Lo guardamos en tu cuenta?
          {failed && <span className="block text-red-700">No se pudo guardar. Revisá la conexión y probá de nuevo.</span>}
        </p>
        <div className="flex items-center gap-2">
          <button type="button" disabled={busy} onClick={accept} className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-3 py-1.5 rounded-lg disabled:opacity-60">
            {busy ? 'Guardando…' : 'Sí, guardarlo'}
          </button>
          <button type="button" disabled={busy} onClick={decline} className="text-teal-900 underline">
            No, gracias
          </button>
        </div>
      </div>
    </div>
  )
}

export default function AccountNotices() {
  const { isCloudEnabled, loading, user } = useAuth()
  const userId = user?.id

  // Retry sessions that couldn't be saved while offline.
  useEffect(() => {
    if (userId) flushPendingSessions(userId)
  }, [userId])

  if (!isCloudEnabled || loading) return null
  if (!user) return <GuestNotices />
  return <GuestImportPrompt key={userId} userId={userId} />
}
