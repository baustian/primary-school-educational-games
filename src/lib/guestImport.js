import { clearGuestSessions, fetchProgress, getGuestSessions, readJson, saveProgress, uploadSessions } from './progressStore'
import { mergeProgress, storageKey as englishGuestKey } from '../games/english-exam/utils/progress'

const handledKey = (userId) => `guestImportHandled:${userId}`

const guestEnglishKey = () => englishGuestKey(localStorage.getItem('userName') || '')

/** What a guest played on this device (null when there's nothing worth importing). */
export function guestDataSummary(userId) {
  try {
    if (localStorage.getItem(handledKey(userId))) return null
    const sessions = getGuestSessions().length
    const totalScore = parseInt(localStorage.getItem('totalScore') || '0', 10) || 0
    const english = readJson(guestEnglishKey(), null)
    const hasEnglish = Boolean(english && (Object.keys(english.topics || {}).length || english.exam?.attempts))
    if (!sessions && !totalScore && !hasEnglish) return null
    return { sessions, totalScore, hasEnglish }
  } catch {
    return null
  }
}

export function dismissGuestImport(userId) {
  try {
    localStorage.setItem(handledKey(userId), new Date().toISOString())
  } catch {
    // ignore
  }
}

/** Moves guest history, English progress and points into the account, then clears them locally. */
export async function importGuestData(userId) {
  await uploadSessions(userId, getGuestSessions())

  const englishKey = guestEnglishKey()
  const english = readJson(englishKey, null)
  if (english) {
    const cloud = await fetchProgress(userId, 'english-exam')
    await saveProgress(userId, 'english-exam', cloud ? mergeProgress(cloud.data, english) : mergeProgress(english, {}))
  }

  const guestScore = parseInt(localStorage.getItem('totalScore') || '0', 10) || 0
  if (guestScore) {
    const cloud = await fetchProgress(userId, 'portal')
    await saveProgress(userId, 'portal', { totalScore: (Number(cloud?.data?.totalScore) || 0) + guestScore })
  }

  clearGuestSessions()
  localStorage.removeItem(englishKey)
  localStorage.setItem('totalScore', '0')
  // Drop this device's cached copies so the freshly merged cloud data loads.
  localStorage.removeItem(`englishExam:user:${userId}`)
  localStorage.removeItem(`englishExam:user:${userId}:dirtyAt`)
  localStorage.removeItem(`portal:${userId}`)
  localStorage.removeItem(`portal:${userId}:dirtyAt`)
  dismissGuestImport(userId)
}
