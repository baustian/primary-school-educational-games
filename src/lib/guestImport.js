import { clearGuestSessions, fetchProgress, getGuestSessions, readJson, saveProgress, uploadSessions } from './progressStore'
import { mergeProgress, storageKey as englishGuestKey } from '../games/english-exam/utils/progress'
import {
  hasProgress as hasFactoryProgress,
  mergeProgress as mergeFactoryProgress,
  storageKey as factoryGuestKey,
  userStorageKey as factoryUserKey,
} from '../games/word-factory/utils/progress'
import {
  hasProgress as hasMathProgress,
  mergeProgress as mergeMathProgress,
  storageKey as mathGuestKey,
  userStorageKey as mathUserKey,
} from '../games/cohete-de-cuentas/utils/progress'

const handledKey = (userId) => `guestImportHandled:${userId}`

const guestEnglishKey = () => englishGuestKey(localStorage.getItem('userName') || '')
const guestFactoryKey = () => factoryGuestKey(localStorage.getItem('userName') || '')
const guestMathKey = () => mathGuestKey(localStorage.getItem('userName') || '')

/** What a guest played on this device (null when there's nothing worth importing). */
export function guestDataSummary(userId) {
  try {
    if (localStorage.getItem(handledKey(userId))) return null
    const sessions = getGuestSessions().length
    const totalScore = parseInt(localStorage.getItem('totalScore') || '0', 10) || 0
    const english = readJson(guestEnglishKey(), null)
    const hasEnglish = Boolean(english && (Object.keys(english.topics || {}).length || english.exam?.attempts))
    const hasFactory = hasFactoryProgress(readJson(guestFactoryKey(), null))
    const hasMath = hasMathProgress(readJson(guestMathKey(), null))
    if (!sessions && !totalScore && !hasEnglish && !hasFactory && !hasMath) return null
    return { sessions, totalScore, hasEnglish, hasFactory, hasMath }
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

/** Moves guest history, English, Word Factory and Cohete de Cuentas progress and points into the account, then clears them locally. */
export async function importGuestData(userId) {
  await uploadSessions(userId, getGuestSessions())

  const englishKey = guestEnglishKey()
  const english = readJson(englishKey, null)
  if (english) {
    const cloud = await fetchProgress(userId, 'english-exam')
    await saveProgress(userId, 'english-exam', cloud ? mergeProgress(cloud.data, english) : mergeProgress(english, {}))
  }

  const factoryKey = guestFactoryKey()
  const factory = readJson(factoryKey, null)
  if (factory) {
    const cloud = await fetchProgress(userId, 'word-factory')
    await saveProgress(userId, 'word-factory', mergeFactoryProgress(cloud?.data, factory))
  }

  const mathKey = guestMathKey()
  const math = readJson(mathKey, null)
  if (math) {
    const cloud = await fetchProgress(userId, 'cohete-de-cuentas')
    await saveProgress(userId, 'cohete-de-cuentas', mergeMathProgress(cloud?.data, math))
  }

  const guestScore = parseInt(localStorage.getItem('totalScore') || '0', 10) || 0
  if (guestScore) {
    const cloud = await fetchProgress(userId, 'portal')
    await saveProgress(userId, 'portal', { totalScore: (Number(cloud?.data?.totalScore) || 0) + guestScore })
  }

  clearGuestSessions()
  localStorage.removeItem(englishKey)
  localStorage.removeItem(factoryKey)
  localStorage.removeItem(mathKey)
  localStorage.setItem('totalScore', '0')
  // Drop this device's cached copies so the freshly merged cloud data loads.
  localStorage.removeItem(`englishExam:user:${userId}`)
  localStorage.removeItem(`englishExam:user:${userId}:dirtyAt`)
  localStorage.removeItem(factoryUserKey(userId))
  localStorage.removeItem(`${factoryUserKey(userId)}:dirtyAt`)
  localStorage.removeItem(mathUserKey(userId))
  localStorage.removeItem(`${mathUserKey(userId)}:dirtyAt`)
  localStorage.removeItem(`portal:${userId}`)
  localStorage.removeItem(`portal:${userId}:dirtyAt`)
  dismissGuestImport(userId)
}
