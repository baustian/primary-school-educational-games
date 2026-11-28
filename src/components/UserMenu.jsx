import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { ROLE_LABELS } from '../data/profileOptions'

/** Avatar + dropdown for signed-in users. */
export default function UserMenu() {
  const { displayName, profile, role, isTeacher, isAdmin, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const navigate = useNavigate()
  const location = useLocation()

  // Close when navigating or clicking outside.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!open) return undefined
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const logout = async () => {
    setOpen(false)
    await signOut()
    navigate('/')
  }

  const item = 'block w-full text-left px-4 py-2.5 hover:bg-teal-50 text-gray-800 font-nunito text-sm'

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2 bg-red-500/60 hover:bg-red-500 rounded-full pl-1 pr-3 py-1 transition-colors"
      >
        {profile?.avatar_url ? (
          <img src={profile.avatar_url} alt="" className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 border-white" referrerPolicy="no-referrer" />
        ) : (
          <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white text-red-600 font-bold flex items-center justify-center text-sm">
            {(displayName || '?').charAt(0).toUpperCase()}
          </span>
        )}
        <span className="text-white font-bold font-nunito text-xs sm:text-sm max-w-[8rem] truncate">{displayName}</span>
        <span className="text-white text-xs" aria-hidden="true">
          ▾
        </span>
      </button>

      {open && (
        <div role="menu" className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border-2 border-gray-100 py-2 z-50">
          <p className="px-4 pb-2 text-xs text-gray-500 font-nunito border-b mb-1">{ROLE_LABELS[role]}</p>
          <Link role="menuitem" to="/mi-progreso" className={item}>
            📈 Mi progreso
          </Link>
          <Link role="menuitem" to="/perfil" className={item}>
            👤 Mi perfil
          </Link>
          {isTeacher && (
            <Link role="menuitem" to="/docente" className={item}>
              👩‍🏫 Panel docente
            </Link>
          )}
          {isAdmin && (
            <Link role="menuitem" to="/admin" className={item}>
              🛠️ Administración
            </Link>
          )}
          <button role="menuitem" type="button" onClick={logout} className={`${item} border-t mt-1 text-red-700`}>
            🚪 Cerrar sesión
          </button>
        </div>
      )}
    </div>
  )
}
