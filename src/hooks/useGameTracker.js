import { useCallback } from 'react'
import { useAuth } from './useAuth'
import { buildSession, GUEST_SESSION_EVENT, saveSession } from '../lib/progressStore'

/**
 * Returns `track(info)` to call when a game or activity finishes. It feeds the
 * progress dashboards (cloud for users, this device for guests).
 * info: { gameId, activity?, score?, correct?, total?, stars?, startedAt?, details? }
 */
export function useGameTracker() {
  const { user } = useAuth()
  const userId = user?.id ?? null

  return useCallback(
    (info) => {
      const session = buildSession(info)
      saveSession(userId, session)
      if (!userId) window.dispatchEvent(new CustomEvent(GUEST_SESSION_EVENT, { detail: session }))
    },
    [userId],
  )
}
