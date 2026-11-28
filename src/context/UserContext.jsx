import { useCallback, useEffect, useMemo, useState } from 'react'
import { UserContext } from './createUserContext'
import { useAuth } from '../hooks/useAuth'
import { useSyncedState } from '../hooks/useSyncedState'

const GUEST_SCORE_KEY = 'totalScore'

// Guests keep the historic format (a plain number under "totalScore").
function loadPortal(key) {
  try {
    if (key === GUEST_SCORE_KEY) return { totalScore: parseInt(localStorage.getItem(key) || '0', 10) || 0 }
    const saved = JSON.parse(localStorage.getItem(key) || 'null')
    return { totalScore: Number(saved?.totalScore) || 0 }
  } catch {
    return { totalScore: 0 }
  }
}

function savePortal(key, value) {
  try {
    localStorage.setItem(key, key === GUEST_SCORE_KEY ? String(value.totalScore) : JSON.stringify(value))
  } catch {
    // Storage blocked.
  }
}

const normalizePortal = (data) => ({ totalScore: Number(data?.totalScore) || 0 })

/**
 * Keeps the original API ({ userName, totalScore, updateUserName, addScore, resetScore })
 * so the games don't care whether the player is a guest or a registered user.
 */
export function UserProvider({ children }) {
  const { user, displayName, updateProfile } = useAuth()
  const [guestName, setGuestName] = useState(() => localStorage.getItem('userName') || '')

  useEffect(() => {
    localStorage.setItem('userName', guestName)
  }, [guestName])

  return (
    <ScoreState
      key={user?.id || 'guest'}
      userId={user?.id ?? null}
      userName={user ? displayName : guestName}
      setGuestName={setGuestName}
      updateProfile={updateProfile}
    >
      {children}
    </ScoreState>
  )
}

function ScoreState({ userId, userName, setGuestName, updateProfile, children }) {
  const [portal, setPortal] = useSyncedState({
    gameId: 'portal',
    localKey: userId ? `portal:${userId}` : GUEST_SCORE_KEY,
    userId,
    load: loadPortal,
    save: savePortal,
    normalize: normalizePortal,
  })

  const updateUserName = useCallback(
    (name) => {
      if (userId) {
        updateProfile({ display_name: name }).catch(() => {})
        return
      }
      // A different guest on the same device starts from zero.
      if (name !== userName) setPortal({ totalScore: 0 })
      setGuestName(name)
    },
    [userId, userName, updateProfile, setGuestName, setPortal],
  )

  const addScore = useCallback(
    (points) => setPortal((current) => ({ ...current, totalScore: current.totalScore + points })),
    [setPortal],
  )

  const resetScore = useCallback(() => setPortal({ totalScore: 0 }), [setPortal])

  const value = useMemo(
    () => ({ userName, totalScore: portal.totalScore, updateUserName, addScore, resetScore }),
    [userName, portal.totalScore, updateUserName, addScore, resetScore],
  )

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>
}
