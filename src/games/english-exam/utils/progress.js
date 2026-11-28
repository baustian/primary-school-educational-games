import { createContext, useCallback, useContext } from 'react'
import { useSyncedState } from '../../../hooks/useSyncedState'

const EMPTY = {
  topics: {}, // { [topicId]: { [activityId]: stars (1-3) } }
  mistakes: {}, // { "topicId:word": count } — drives "Repaso rápido"
  exam: { best: null, attempts: 0 },
  settings: { uppercase: true, keyboard: false, age: 6 },
}

export const storageKey = (userName) => `englishExam:${userName || 'invitado'}`
const userStorageKey = (userId) => `englishExam:user:${userId}`

export function normalizeProgress(saved) {
  if (!saved || typeof saved !== 'object') return EMPTY
  return { ...EMPTY, ...saved, settings: { ...EMPTY.settings, ...saved.settings } }
}

function load(key) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? normalizeProgress(JSON.parse(raw)) : EMPTY
  } catch {
    return EMPTY
  }
}

// Combines progress from two places (e.g. guest play + account) keeping the best of each.
export function mergeProgress(base, extra) {
  const a = normalizeProgress(base)
  const b = normalizeProgress(extra)
  const topics = { ...a.topics }
  for (const [topicId, activities] of Object.entries(b.topics)) {
    const merged = { ...(topics[topicId] || {}) }
    for (const [activityId, stars] of Object.entries(activities)) {
      merged[activityId] = Math.max(merged[activityId] || 0, stars || 0)
    }
    topics[topicId] = merged
  }
  const mistakes = { ...a.mistakes }
  for (const [key, count] of Object.entries(b.mistakes)) mistakes[key] = Math.max(mistakes[key] || 0, count)
  const bests = [a.exam.best, b.exam.best].filter((v) => v != null)
  return {
    ...a,
    topics,
    mistakes,
    exam: { best: bests.length ? Math.max(...bests) : null, attempts: (a.exam.attempts || 0) + (b.exam.attempts || 0) },
  }
}

// Registered users sync to the cloud; guests keep progress per name on this device.
export function useProgress(userName, userId) {
  const [progress, setProgress] = useSyncedState({
    gameId: 'english-exam',
    localKey: userId ? userStorageKey(userId) : storageKey(userName),
    userId,
    load,
    normalize: normalizeProgress,
  })

  const saveStars = useCallback((topicId, activityId, stars) => {
    setProgress((p) => {
      const topic = p.topics[topicId] || {}
      if ((topic[activityId] || 0) >= stars) return p
      return { ...p, topics: { ...p.topics, [topicId]: { ...topic, [activityId]: stars } } }
    })
  }, [setProgress])

  const recordAnswer = useCallback((key, firstTry) => {
    setProgress((p) => {
      const current = p.mistakes[key] || 0
      const next = firstTry ? Math.max(0, current - 1) : current + 1
      if (next === current) return p
      const mistakes = { ...p.mistakes, [key]: next }
      if (next === 0) delete mistakes[key]
      return { ...p, mistakes }
    })
  }, [setProgress])

  const saveExam = useCallback((score) => {
    setProgress((p) => ({
      ...p,
      exam: { best: Math.max(p.exam.best ?? 0, score), attempts: p.exam.attempts + 1 },
    }))
  }, [setProgress])

  const setSetting = useCallback((key, value) => {
    setProgress((p) => ({ ...p, settings: { ...p.settings, [key]: value } }))
  }, [setProgress])

  const resetProgress = useCallback(() => {
    setProgress((p) => ({ ...EMPTY, settings: p.settings }))
  }, [setProgress])

  return { progress, saveStars, recordAnswer, saveExam, setSetting, resetProgress }
}

export const starsFor = (correct, total) => {
  if (!total) return 3
  const ratio = correct / total
  if (ratio >= 0.85) return 3
  if (ratio >= 0.55) return 2
  return 1
}

// Settings that deeply nested components need (uppercase display, keyboard mode…)
export const SettingsContext = createContext({ settings: EMPTY.settings, setSetting: () => {} })
export const useSettings = () => useContext(SettingsContext)

export function shuffle(array) {
  const arr = [...array]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export const pickRandom = (array) => array[Math.floor(Math.random() * array.length)]
