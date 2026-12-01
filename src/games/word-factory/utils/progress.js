import { createContext, useCallback, useContext } from 'react'
import { useSyncedState } from '../../../hooks/useSyncedState'

const EMPTY = {
  levels: {}, // { [levelId]: { build: estrellas, count: estrellas } }
  mistakes: {}, // { PALABRA: veces que costó } — alimenta el repaso
  settings: { lowercase: false },
}

export const storageKey = (userName) => `wordFactory:${userName || 'invitado'}`
export const userStorageKey = (userId) => `wordFactory:user:${userId}`

export function normalizeProgress(saved) {
  if (!saved || typeof saved !== 'object') return EMPTY
  return {
    ...EMPTY,
    ...saved,
    levels: saved.levels || {},
    mistakes: saved.mistakes || {},
    settings: { ...EMPTY.settings, ...saved.settings },
  }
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
  for (const [word, count] of Object.entries(b.mistakes)) mistakes[word] = Math.max(mistakes[word] || 0, count)
  return { ...a, levels, mistakes }
}

export const hasProgress = (saved) => Boolean(saved && Object.keys(saved.levels || {}).length)

// Usuarios registrados: se sincroniza con la nube. Invitados: por nombre en este dispositivo.
export function useProgress(userName, userId) {
  const [progress, setProgress] = useSyncedState({
    gameId: 'word-factory',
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
    (word, firstTry) => {
      setProgress((p) => {
        const current = p.mistakes[word] || 0
        const next = firstTry ? Math.max(0, current - 1) : current + 1
        if (next === current) return p
        const mistakes = { ...p.mistakes, [word]: next }
        if (next === 0) delete mistakes[word]
        return { ...p, mistakes }
      })
    },
    [setProgress],
  )

  const setSetting = useCallback(
    (key, value) => setProgress((p) => ({ ...p, settings: { ...p.settings, [key]: value } })),
    [setProgress],
  )

  return { progress, saveStars, recordAnswer, setSetting }
}

export const starsFor = (correct, total) => {
  if (!total) return 3
  const ratio = correct / total
  if (ratio >= 0.85) return 3
  if (ratio >= 0.55) return 2
  return 1
}

// Mayúscula (imprenta, 1.er grado) o minúscula, para los componentes que muestran texto.
export const CaseContext = createContext(false)
export const useLowercase = () => useContext(CaseContext)
