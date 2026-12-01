import { LEVELS, wordOf } from '../data/words.js'

export function shuffle(array) {
  const arr = [...array]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

const VOWELS = ['A', 'E', 'I', 'O', 'U']
const stripAccents = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFC')
const isVowel = (ch) => VOWELS.includes(stripAccents(ch))
// Grupos que se pueden "confundir" cambiando L por R (PLA / PRA).
const LIQUID_SWAP = /^([BCFGP])([LR])/

/**
 * Sílabas "parecidas" a una sílaba dada: son las que de verdad hacen pensar
 * (PA/PE, MAN/MA, PLA/PRA/PA), no sílabas al azar.
 */
function lookAlikes(syllable) {
  const plain = stripAccents(syllable)
  const out = new Set()

  // Cambiar la vocal (solo con una vocal, y no en QU/GU, que darían sílabas imposibles como QUA).
  if (!/QU|GU|GÜ/.test(plain) && [...plain].filter(isVowel).length === 1) {
    const index = [...plain].findIndex(isVowel)
    for (const v of VOWELS) {
      if (v !== plain[index]) out.add(plain.slice(0, index) + v + plain.slice(index + 1))
    }
  }

  // Sílaba con cola: sacarle la consonante final (MAN → MA).
  if (plain.length >= 3 && !isVowel(plain.at(-1))) out.add(plain.slice(0, -1))

  // Sílaba trabada: cambiar L por R (PLA → PRA) o sacar la segunda consonante (TRE → TE).
  const liquid = plain.match(LIQUID_SWAP)
  if (liquid) out.add(plain.replace(LIQUID_SWAP, `${liquid[1]}${liquid[2] === 'L' ? 'R' : 'L'}`))
  if (/^[BCDFGPT][LR][AEIOU]/.test(plain)) out.add(plain[0] + plain.slice(2))

  // ZE / ZI casi no se escriben en castellano (se usa CE / CI).
  return [...out].filter((s) => s.length > 0 && !/^(QU|GU)[AO]|Z[EI]/.test(s))
}

/** Fichas de sílabas para una palabra: las correctas más distractores parecidos. */
export function makeTiles(item, level) {
  const own = item.syllables
  const ownPlain = new Set(own.map(stripAccents))
  const ok = (s) => !ownPlain.has(stripAccents(s))

  const similar = shuffle([...new Set(own.flatMap(lookAlikes))].filter(ok))
  const fromLevel = shuffle([...new Set(level.words.flatMap((wd) => wd.syllables))].filter(ok))
  const count = level.distractors

  const picked = []
  for (const s of [...similar.slice(0, Math.ceil(count / 2) + 1), ...fromLevel, ...similar]) {
    if (picked.length >= count) break
    if (!picked.some((p) => stripAccents(p) === stripAccents(s))) picked.push(s)
  }
  return shuffle([...own, ...picked]).map((text, id) => ({ id, text }))
}

/** Elige palabras para una ronda, dando más chances a las que más cuestan. */
export function pickWords(pool, count, mistakes = {}) {
  const candidates = pool.map((item) => ({ item, weight: 1 + 3 * (mistakes[wordOf(item)] || 0) }))
  const picked = []
  while (picked.length < count && candidates.length) {
    const total = candidates.reduce((s, c) => s + c.weight, 0)
    let r = Math.random() * total
    const index = candidates.findIndex((c) => (r -= c.weight) < 0)
    picked.push(candidates.splice(index < 0 ? 0 : index, 1)[0].item)
  }
  return picked
}

/** Palabras de todas las estaciones, con su estación (para el repaso). */
export const ALL_WORDS = LEVELS.flatMap((level) => level.words.map((item) => ({ item, level })))
