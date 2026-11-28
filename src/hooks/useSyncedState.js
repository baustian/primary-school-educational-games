import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchProgress, saveProgress } from '../lib/progressStore'
import { supabase } from '../lib/supabase'

const defaultLoad = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

const defaultSave = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage full or blocked.
  }
}

const identity = (value) => value

/**
 * State cached in localStorage and, for signed-in users, synced to game_progress.
 * - Guests: localStorage only (exactly the previous behaviour).
 * - Users: the cloud copy wins on load unless this device has newer unsynced
 *   changes; changes are pushed with a short debounce.
 *
 * `load`, `save` and `normalize` must be stable (module-level) functions.
 * Mount with a `key` per user so the state resets when the account changes.
 */
export function useSyncedState({ gameId, localKey, userId, load = defaultLoad, save = defaultSave, normalize = identity, initial }) {
  const [state, setState] = useState(() => load(localKey, initial))
  const [cloudReady, setCloudReady] = useState(false)
  const lastSynced = useRef(null)
  const dirtyKey = `${localKey}:dirtyAt`
  const syncing = Boolean(userId && supabase)

  useEffect(() => {
    save(localKey, state)
  }, [state, localKey, save])

  // Wrapped setter: remembers that this device has changes the cloud hasn't seen yet.
  const update = useCallback(
    (next) => {
      if (syncing) {
        try {
          localStorage.setItem(dirtyKey, String(Date.now()))
        } catch {
          // ignore
        }
      }
      setState(next)
    },
    [syncing, dirtyKey],
  )

  useEffect(() => {
    if (!syncing) return undefined
    let cancelled = false
    fetchProgress(userId, gameId)
      .then((row) => {
        if (cancelled) return
        const dirtyAt = Number(localStorage.getItem(dirtyKey) || 0)
        const cloudAt = row ? Date.parse(row.updated_at) : 0
        if (row && dirtyAt <= cloudAt) {
          const value = normalize(row.data)
          lastSynced.current = JSON.stringify(value)
          setState(value)
          localStorage.removeItem(dirtyKey)
        }
        setCloudReady(true)
      })
      .catch(() => {
        // Offline: keep playing locally; the dirty flag keeps local changes for next time.
      })
    return () => {
      cancelled = true
    }
  }, [syncing, userId, gameId, dirtyKey, normalize])

  useEffect(() => {
    if (!syncing || !cloudReady) return undefined
    const json = JSON.stringify(state)
    if (json === lastSynced.current) return undefined
    const timer = setTimeout(() => {
      saveProgress(userId, gameId, state)
        .then(() => {
          lastSynced.current = json
          localStorage.removeItem(dirtyKey)
        })
        .catch(() => {})
    }, 1200)
    return () => clearTimeout(timer)
  }, [state, syncing, cloudReady, userId, gameId, dirtyKey])

  return [state, update]
}
