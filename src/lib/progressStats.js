import { games } from '../data/games'
import { ACTIVITIES, findTopic } from '../games/english-exam/data/topics'
import { ACTIVITIES as FACTORY_ACTIVITIES, findLevel } from '../games/word-factory/data/words'
import { ACTIVITIES as MATH_ACTIVITIES, findLevel as findMathLevel } from '../games/cohete-de-cuentas/data/levels'

const DAY = 24 * 60 * 60 * 1000

export const gameTitle = (gameId) => {
  if (gameId === 'portal') return 'Portal'
  const game = games.find((g) => g.id === gameId)
  return game ? `${game.icon} ${game.title}` : gameId
}

/** Human label for a session's activity (mostly English-game topics). */
export function activityLabel(session) {
  const { game_id: gameId, activity } = session
  if (!activity) return ''
  if (gameId === 'ruleta-de-palabras') return activity === 'computer' ? 'vs. computadora' : '2 jugadores'
  if (gameId === 'word-factory') {
    if (activity === 'review') return 'Repaso'
    const [levelId, activityId] = activity.split(':')
    const level = findLevel(levelId)
    const act = FACTORY_ACTIVITIES[activityId]
    return [level ? `${level.icon} ${level.title}` : levelId, act?.title].filter(Boolean).join(' · ')
  }
  if (gameId === 'cohete-de-cuentas') {
    if (activity === 'review') return 'Repaso'
    const [levelId, activityId] = activity.split(':')
    const level = findMathLevel(levelId)
    const act = MATH_ACTIVITIES[activityId]
    return [level ? `${level.icon} ${level.title}` : levelId, act?.title].filter(Boolean).join(' · ')
  }
  if (gameId === 'english-exam') {
    if (activity === 'exam') return 'Examen de práctica'
    if (activity === 'review') return 'Repaso rápido'
    const [topicId, activityId] = activity.split(':')
    const topic = findTopic(topicId)
    const act = ACTIVITIES[activityId]
    return [topic ? `${topic.icon} ${topic.es}` : topicId, act?.title].filter(Boolean).join(' · ')
  }
  return activity
}

export function resultLabel(session) {
  if (session.game_id === 'ruleta-de-palabras') {
    const r = session.details?.result
    const outcome = r === 'win' ? '🏆 Ganó' : r === 'loss' ? 'Perdió' : r === 'tie' ? 'Empate' : ''
    return [`${session.score ?? 0} pts`, outcome].filter(Boolean).join(' · ')
  }
  if (session.total) return `${session.correct ?? 0}/${session.total}${session.stars ? ` · ${'⭐'.repeat(session.stars)}` : ''}`
  if (session.stars) return '⭐'.repeat(session.stars)
  return session.score != null ? `${session.score} pts` : '—'
}

export const startOfDay = (date) => {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d
}

// Monday-based week start.
export const startOfWeek = (date) => {
  const d = startOfDay(date)
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  return d
}

const dayKey = (date) => startOfDay(date).toISOString()

export function formatDuration(seconds) {
  if (!seconds) return '0 min'
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${Math.max(1, minutes)} min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m ? `${h} h ${m} min` : `${h} h`
}

export const formatDate = (iso, opts = { day: 'numeric', month: 'short' }) =>
  new Date(iso).toLocaleDateString('es-AR', opts)

export const formatDateTime = (iso) =>
  new Date(iso).toLocaleString('es-AR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

export const percent = (correct, total) => (total ? Math.round((correct / total) * 100) : null)

export function sinceFor(rangeDays) {
  return rangeDays ? new Date(startOfDay(Date.now()).getTime() - (rangeDays - 1) * DAY) : null
}

export const filterSince = (sessions, since) =>
  since ? sessions.filter((s) => new Date(s.played_at) >= since) : sessions

/** Headline numbers for a list of sessions. */
export function summarize(sessions) {
  let correct = 0
  let total = 0
  let seconds = 0
  const days = new Set()
  for (const s of sessions) {
    if (s.total) {
      correct += s.correct || 0
      total += s.total
    }
    seconds += s.duration_seconds || 0
    days.add(dayKey(s.played_at))
  }
  return {
    sessions: sessions.length,
    accuracy: percent(correct, total),
    seconds,
    activeDays: days.size,
    streak: currentStreak(days),
    lastPlayed: sessions.length ? sessions[sessions.length - 1].played_at : null,
  }
}

// Consecutive days with activity ending today (or yesterday, so it doesn't drop at breakfast).
function currentStreak(daySet) {
  let cursor = startOfDay(Date.now())
  if (!daySet.has(cursor.toISOString())) cursor = new Date(cursor.getTime() - DAY)
  let streak = 0
  while (daySet.has(startOfDay(cursor).toISOString())) {
    streak += 1
    cursor = new Date(cursor.getTime() - DAY)
  }
  return streak
}

/**
 * Buckets sessions by day (short ranges) or week (long ranges), including empty buckets.
 * Returns [{ start, label, sessions, accuracy, seconds }].
 */
export function timeline(sessions, rangeDays) {
  const byWeek = !rangeDays || rangeDays > 31
  const first = sessions.length ? new Date(sessions[0].played_at) : new Date()
  const from = rangeDays ? sinceFor(rangeDays) : first
  const startOf = byWeek ? startOfWeek : startOfDay
  const step = byWeek ? 7 * DAY : DAY

  const buckets = []
  const index = new Map()
  for (let t = startOf(from).getTime(); t <= Date.now(); t = startOf(new Date(t + step + 2 * 60 * 60 * 1000)).getTime()) {
    const start = new Date(t)
    index.set(start.getTime(), buckets.length)
    buckets.push({
      start,
      label: byWeek ? `Sem. ${formatDate(start)}` : formatDate(start, { weekday: 'short', day: 'numeric' }),
      longLabel: byWeek ? `Semana del ${formatDate(start, { day: 'numeric', month: 'long' })}` : formatDate(start, { weekday: 'long', day: 'numeric', month: 'long' }),
      sessions: 0,
      correct: 0,
      total: 0,
      seconds: 0,
    })
  }
  for (const s of sessions) {
    const i = index.get(startOf(new Date(s.played_at)).getTime())
    if (i == null) continue
    const b = buckets[i]
    b.sessions += 1
    b.seconds += s.duration_seconds || 0
    if (s.total) {
      b.correct += s.correct || 0
      b.total += s.total
    }
  }
  return buckets.map((b) => ({ ...b, accuracy: percent(b.correct, b.total) }))
}

/** Per-game breakdown, most played first. */
export function byGame(sessions) {
  const map = new Map()
  for (const s of sessions) {
    const g = map.get(s.game_id) || { gameId: s.game_id, sessions: 0, correct: 0, total: 0, seconds: 0, bestScore: null, lastPlayed: null }
    g.sessions += 1
    g.seconds += s.duration_seconds || 0
    if (s.total) {
      g.correct += s.correct || 0
      g.total += s.total
    }
    if (s.score != null) g.bestScore = Math.max(g.bestScore ?? 0, s.score)
    g.lastPlayed = s.played_at
    map.set(s.game_id, g)
  }
  return [...map.values()]
    .map((g) => ({ ...g, accuracy: percent(g.correct, g.total) }))
    .sort((a, b) => b.sessions - a.sessions)
}
