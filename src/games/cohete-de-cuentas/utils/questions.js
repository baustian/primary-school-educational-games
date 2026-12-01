import { findLevel, LEVELS, QUESTIONS_PER_ROUND } from '../data/levels.js'

/**
 * Una pregunta: { a, b, op, result, hide, level, activity }.
 * `hide` es la parte que hay que encontrar: 'result' (23 + 45 = ?) o 'a' / 'b' (23 + ? = 68).
 */

const shuffle = (list) => {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

export const OP_SYMBOL = { '+': '+', '-': '−' }
export const OP_WORD = { '+': 'más', '-': 'menos' }

export const opKey = (q) => `${q.a}${q.op}${q.b}`
export const answerOf = (q) => q[q.hide]
export const opText = (q) => `${q.a} ${OP_SYMBOL[q.op]} ${q.b} = ${q.result}`
export const opSentence = (q) => `${q.a} ${OP_WORD[q.op]} ${q.b} es igual a ${q.result}`

/** Lo que se lee en voz alta al mostrar la pregunta. */
export function questionSentence(q) {
  const part = (key) => (q.hide === key ? 'cuánto' : q[key])
  if (q.hide === 'result') return `¿Cuánto es ${q.a} ${OP_WORD[q.op]} ${q.b}?`
  return `¿Qué número falta? ${part('a')} ${OP_WORD[q.op]} ${part('b')} es igual a ${q.result}`
}

function makeQuestion(level, op, activity, numbers = level.make(op)) {
  const { a, b } = numbers
  const result = op === '+' ? a + b : a - b
  const hide = activity === 'missing' ? (Math.random() < 0.6 ? 'b' : 'a') : 'result'
  return { a, b, op, result, hide, level, activity }
}

/** Una ronda de un planeta: mitad sumas, mitad restas, sin cuentas repetidas. */
export function buildRound(levelId, activity) {
  const level = findLevel(levelId)
  const ops = shuffle(Array.from({ length: QUESTIONS_PER_ROUND }, (_, i) => (i % 2 ? '-' : '+')))
  const seen = new Set()
  return ops.map((op) => {
    let q = makeQuestion(level, op, activity)
    for (let tries = 0; seen.has(opKey(q)) && tries < 20; tries++) q = makeQuestion(level, op, activity)
    seen.add(opKey(q))
    return q
  })
}

// Las cuentas que costaron se guardan como "planeta:23+45".
export const mistakeKey = (q) => `${q.level.id}:${opKey(q)}`

function parseMistake(key) {
  const match = /^([\w-]+):(\d+)([+-])(\d+)$/.exec(key)
  const level = match && findLevel(match[1])
  if (!level) return null
  return { level, op: match[3], numbers: { a: Number(match[2]), b: Number(match[4]) } }
}

/**
 * Repaso: primero las cuentas que más costaron y el resto de los planetas ya visitados.
 * Casi todo para resolver escribiendo; algunas para elegir.
 */
export function buildReview(progress) {
  const activityAt = (i) => (i % 3 === 2 ? 'choose' : 'write')
  const out = []
  const seen = new Set()
  const push = (q) => {
    if (seen.has(opKey(q))) return
    seen.add(opKey(q))
    out.push(q)
  }

  const missed = Object.entries(progress.mistakes)
    .sort((x, y) => y[1] - x[1])
    .map(([key]) => parseMistake(key))
    .filter(Boolean)
  for (const m of missed.slice(0, Math.ceil(QUESTIONS_PER_ROUND * 0.6))) {
    push(makeQuestion(m.level, m.op, activityAt(out.length), m.numbers))
  }

  const visited = LEVELS.filter((l) => progress.levels[l.id])
  const pool = visited.length ? visited : LEVELS.slice(0, 2)
  for (let tries = 0; out.length < QUESTIONS_PER_ROUND && tries < 100; tries++) {
    const level = pool[Math.floor(Math.random() * pool.length)]
    push(makeQuestion(level, Math.random() < 0.5 ? '+' : '-', activityAt(out.length)))
  }
  return shuffle(out).map((q, i) => ({ ...q, activity: activityAt(i) }))
}

// Errores típicos, para que las opciones de "Elegir" obliguen a pensar.
function typicalMistakes(q) {
  const { a, b, op } = q
  const da = String(a).split('').reverse().map(Number)
  const db = String(b).split('').reverse().map(Number)
  const columns = Math.max(da.length, db.length)
  let noCarry = 0
  for (let i = columns - 1; i >= 0; i--) {
    const x = da[i] || 0
    const y = db[i] || 0
    // Suma sin llevarse / resta "el más chico del más grande" en cada columna.
    noCarry = noCarry * 10 + (op === '+' ? (x + y) % 10 : Math.abs(x - y))
  }
  return [noCarry, op === '+' ? Math.abs(a - b) : a + b]
}

/** Cuatro opciones: la correcta y tres parecidas. */
export function chooseOptions(q) {
  const answer = answerOf(q)
  const near = [1, -1, 2, -2, 10, -10]
  if (answer >= 100) near.push(100, -100)
  const valid = (n) => Number.isInteger(n) && n >= 0 && n !== answer
  const picks = []
  const add = (n) => {
    if (valid(n) && !picks.includes(n) && picks.length < 3) picks.push(n)
  }
  if (q.hide === 'result') shuffle(typicalMistakes(q)).slice(0, 1).forEach(add)
  shuffle(near).forEach((d) => add(answer + d))
  for (let d = 3; picks.length < 3; d++) add(answer + d)
  return shuffle([answer, ...picks])
}
