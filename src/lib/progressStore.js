import { supabase } from './supabase'

// Guests keep their history on this device so it can be imported after registering.
const GUEST_SESSIONS_KEY = 'guestSessions'
const pendingKey = (userId) => `pendingSessions:${userId}`
const MAX_LOCAL_SESSIONS = 300
const MAX_DURATION_SECONDS = 4 * 60 * 60

export const GUEST_SESSION_EVENT = 'aprender-jugando:guest-session'

export function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage full or blocked: nothing else we can do.
  }
}

function newId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID()
  // RFC 4122 v4 fallback for very old browsers.
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

const intOrNull = (value) => (Number.isFinite(value) ? Math.round(value) : null)

/**
 * Builds a game_sessions row.
 * @param {object} info { gameId, activity, score, correct, total, stars, startedAt, durationSeconds, details }
 */
export function buildSession({ gameId, activity = null, score, correct, total, stars, startedAt, durationSeconds, details = null }) {
  const seconds = durationSeconds ?? (startedAt ? (Date.now() - startedAt) / 1000 : null)
  return {
    id: newId(),
    game_id: gameId,
    activity,
    score: intOrNull(score),
    correct: intOrNull(correct),
    total: intOrNull(total),
    stars: intOrNull(stars),
    duration_seconds: Number.isFinite(seconds) ? Math.min(Math.max(0, Math.round(seconds)), MAX_DURATION_SECONDS) : null,
    details,
    played_at: new Date().toISOString(),
  }
}

const appendLocal = (key, session) => {
  const list = readJson(key, [])
  writeJson(key, [...list, session].slice(-MAX_LOCAL_SESSIONS))
}

/** Saves a finished game: to the cloud for users, on this device for guests. */
export async function saveSession(userId, session) {
  if (!userId || !supabase) {
    appendLocal(GUEST_SESSIONS_KEY, session)
    return
  }
  const { error } = await supabase.from('game_sessions').insert({ ...session, user_id: userId })
  // Offline or a hiccup: keep it and retry on the next visit.
  if (error) appendLocal(pendingKey(userId), session)
}

/** Inserts sessions ignoring the ones that were already saved (ids are stable). */
export async function uploadSessions(userId, sessions) {
  for (let i = 0; i < sessions.length; i += 200) {
    const rows = sessions.slice(i, i + 200).map((s) => ({ ...s, user_id: userId }))
    const { error } = await supabase.from('game_sessions').upsert(rows, { onConflict: 'id', ignoreDuplicates: true })
    if (error) throw error
  }
}

export async function flushPendingSessions(userId) {
  if (!userId || !supabase) return
  const pending = readJson(pendingKey(userId), [])
  if (!pending.length) return
  try {
    await uploadSessions(userId, pending)
    localStorage.removeItem(pendingKey(userId))
  } catch {
    // Still offline; try again later.
  }
}

export const getGuestSessions = () => readJson(GUEST_SESSIONS_KEY, [])
export const clearGuestSessions = () => {
  try {
    localStorage.removeItem(GUEST_SESSIONS_KEY)
  } catch {
    // ignore
  }
}

export async function fetchProgress(userId, gameId) {
  const { data, error } = await supabase
    .from('game_progress')
    .select('data, updated_at')
    .eq('user_id', userId)
    .eq('game_id', gameId)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function fetchAllProgress(userId) {
  const { data, error } = await supabase.from('game_progress').select('game_id, data, updated_at').eq('user_id', userId)
  if (error) throw error
  return Object.fromEntries((data || []).map((row) => [row.game_id, row]))
}

export async function saveProgress(userId, gameId, data) {
  const { error } = await supabase
    .from('game_progress')
    .upsert({ user_id: userId, game_id: gameId, data, updated_at: new Date().toISOString() })
  if (error) throw error
}

/** Sessions for one or more users, oldest first. */
export async function fetchSessions(userIds, { since } = {}) {
  const ids = Array.isArray(userIds) ? userIds : [userIds]
  if (!ids.length) return []
  const rows = []
  const pageSize = 1000
  for (let from = 0; from < 20000; from += pageSize) {
    let query = supabase
      .from('game_sessions')
      .select('id, user_id, game_id, activity, score, correct, total, stars, duration_seconds, details, played_at')
      .in('user_id', ids)
      .order('played_at', { ascending: true })
      .range(from, from + pageSize - 1)
    if (since) query = query.gte('played_at', since.toISOString())
    const { data, error } = await query
    if (error) throw error
    rows.push(...data)
    if (data.length < pageSize) break
  }
  return rows
}
