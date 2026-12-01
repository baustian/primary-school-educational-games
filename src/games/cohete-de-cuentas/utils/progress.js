import { useCallback } from 'react'
import { useSyncedState } from '../../../hooks/useSyncedState'

export const GAME_ID = 'cohete-de-cuentas'
const MAX_MISTAKES = 40

const EMPTY = {
  levels: {}, // { [levelId]: { choose: estrellas, write: estrellas, missing: estrellas } }
  mistakes: {}, // { 'planeta:23+45': veces que costó } — alimenta el repaso
}

export const storageKey = (userName) => `coheteDeCuentas:${userName || 'invitado'}`
export const userStorageKey = (userId) => `coheteDeCuentas:user:${userId}`

export function normalizeProgress(saved) {
  if (!saved || typeof saved !== 'object') return EMPTY
  return { ...EMPTY, ...saved, levels: saved.levels || {}, mistakes: saved.mistakes || {} }
}

function load(key) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? normalizeProgress(JSON.parse(raw)) : EMPTY
  } catch {
    return EMPTY
  }
}

// Junta el progreso de dos lugares (invitado + cuenta) quedándose con lo mejor de cada uno.
export function mergeProgress(base, extra) {
  const a = normalizeProgress(base)
  const b = normalizeProgress(extra)
  const levels = { ...a.levels }
  for (const [levelId, activities] of Object.entries(b.levels)) {
    const merged = { ...(levels[levelId] || {}) }
    for (const [activity, stars] of Object.entries(activities)) {
      merged[activity] = Math.max(merged[activity] || 0, stars || 0)
    }
    levels[levelId] = merged
  }
  const mistakes = { ...a.mistakes }
  for (const [key, count] of Object.entries(b.mistakes)) mistakes[key] = Math.max(mistakes[key] || 0, count)
  return { ...a, levels, mistakes }
}

export const hasProgress = (saved) => Boolean(saved && Object.keys(saved.levels || {}).length)

// Si hay demasiadas cuentas guardadas para repasar, se olvidan las que menos costaron.
function trimMistakes(mistakes) {
  const entries = Object.entries(mistakes)
  if (entries.length <= MAX_MISTAKES) return mistakes
  // Las más nuevas primero, así ante un empate se olvidan las más viejas.
  return Object.fromEntries(entries.reverse().sort((x, y) => y[1] - x[1]).slice(0, MAX_MISTAKES))
}

// Usuarios registrados: se sincroniza con la nube. Invitados: por nombre en este dispositivo.
export function useProgress(userName, userId) {
  const [progress, setProgress] = useSyncedState({
    gameId: GAME_ID,
    localKey: userId ? userStorageKey(userId) : storageKey(userName),
    userId,
    load,
    normalize: normalizeProgress,
  })

  const saveStars = useCallback(
    (levelId, activity, stars) => {
      setProgress((p) => {
        const level = p.levels[levelId] || {}
        if ((level[activity] || 0) >= stars) return p
        return { ...p, levels: { ...p.levels, [levelId]: { ...level, [activity]: stars } } }
      })
    },
    [setProgress],
  )

  const recordAnswer = useCallback(
    (key, firstTry) => {
      setProgress((p) => {
        const current = p.mistakes[key] || 0
        const next = firstTry ? Math.max(0, current - 1) : current + 1
        if (next === current) return p
        const mistakes = { ...p.mistakes, [key]: next }
        if (next === 0) delete mistakes[key]
        return { ...p, mistakes: trimMistakes(mistakes) }
      })
    },
    [setProgress],
  )

  return { progress, saveStars, recordAnswer }
}

export const starsFor = (correct, total) => {
  if (!total) return 3
  const ratio = correct / total
  if (ratio >= 0.85) return 3
  if (ratio >= 0.55) return 2
  return 1
}
