// Planetas del Cohete de Cuentas, de menor a mayor dificultad.
// Cada planeta sabe generar sumas y restas de su nivel: `make('+')` / `make('-')`
// devuelven { a, b } (para la resta siempre a >= b, así el resultado nunca es negativo).

export const QUESTIONS_PER_ROUND = 10

const rnd = (min, max) => min + Math.floor(Math.random() * (max - min + 1))
const coin = () => Math.random() < 0.5

export const LEVELS = [
  {
    id: 'hasta-10',
    title: 'Hasta 10',
    subtitle: 'Sumas y restas con los dedos',
    example: '4 + 3 · 9 − 5',
    icon: '🌱',
    color: 'from-lime-400 to-green-600',
    make: (op) => {
      if (op === '+') {
        const a = rnd(1, 9)
        return { a, b: rnd(1, 10 - a) }
      }
      const a = rnd(2, 10)
      return { a, b: rnd(1, a - 1) }
    },
  },
  {
    id: 'hasta-20',
    title: 'Hasta 20',
    subtitle: 'Pasando el 10',
    example: '8 + 5 · 15 − 7',
    icon: '🌼',
    color: 'from-amber-400 to-orange-500',
    make: (op) => {
      if (op === '+') {
        const sum = rnd(11, 20)
        const a = rnd(Math.max(2, sum - 9), Math.min(18, sum - 2))
        return { a, b: sum - a }
      }
      const a = rnd(11, 20)
      return { a, b: rnd(2, Math.min(10, a - 1)) }
    },
  },
  {
    id: 'decenas',
    title: 'Decenas',
    subtitle: 'Contando de 10 en 10',
    example: '30 + 40 · 56 − 20',
    icon: '🪐',
    color: 'from-sky-400 to-blue-600',
    make: (op) => {
      // Mitad decenas redondas (30 + 40), mitad número + decenas (56 − 20).
      if (coin()) {
        if (op === '+') {
          const ta = rnd(1, 8)
          return { a: ta * 10, b: rnd(1, 9 - ta) * 10 }
        }
        const ta = rnd(2, 9)
        return { a: ta * 10, b: rnd(1, ta - 1) * 10 }
      }
      const ua = rnd(1, 9)
      if (op === '+') {
        const ta = rnd(1, 7)
        return { a: ta * 10 + ua, b: rnd(1, 8 - ta) * 10 }
      }
      const ta = rnd(2, 9)
      return { a: ta * 10 + ua, b: rnd(1, ta - 1) * 10 }
    },
  },
  {
    id: 'hasta-99',
    title: 'Hasta 99',
    subtitle: 'Decenas con decenas, unidades con unidades',
    example: '23 + 45 · 68 − 25',
    icon: '🌍',
    color: 'from-teal-400 to-emerald-600',
    columns: true,
    make: (op) => {
      // Sin "llevarse" ni "pedir prestado": cada columna se resuelve sola.
      if (op === '+') {
        const ta = rnd(1, 7)
        const ua = rnd(0, 8)
        return { a: ta * 10 + ua, b: rnd(1, 8 - ta) * 10 + rnd(1, 9 - ua) }
      }
      const ta = rnd(2, 9)
      const ua = rnd(1, 9)
      return { a: ta * 10 + ua, b: rnd(1, ta - 1) * 10 + rnd(0, ua) }
    },
  },
  {
    id: 'llevando',
    title: 'Me llevo una',
    subtitle: 'Con dificultad: llevar y desarmar decenas',
    example: '37 + 48 · 62 − 29',
    icon: '🔥',
    color: 'from-rose-500 to-red-600',
    columns: true,
    make: (op) => {
      if (op === '+') {
        // Las unidades suman 10 o más → se lleva una decena.
        const ua = rnd(1, 9)
        const ub = rnd(10 - ua, 9)
        const ta = rnd(1, 7)
        return { a: ta * 10 + ua, b: rnd(0, 8 - ta) * 10 + ub }
      }
      // Las unidades de arriba no alcanzan → se desarma una decena.
      const ua = rnd(0, 8)
      const ub = rnd(ua + 1, 9)
      const ta = rnd(2, 9)
      return { a: ta * 10 + ua, b: rnd(1, ta - 1) * 10 + ub }
    },
  },
  {
    id: 'cientos',
    title: 'Más de 100',
    subtitle: 'Centenas, decenas y unidades',
    example: '245 + 132 · 380 − 50',
    icon: '🌟',
    color: 'from-violet-500 to-purple-700',
    columns: true,
    make: (op) => {
      if (op === '+') {
        const a = rnd(100, 850)
        const b = coin() ? rnd(11, 99) : rnd(100, 999 - a)
        return { a, b }
      }
      const a = rnd(150, 999)
      const b = coin() ? rnd(11, 99) : rnd(100, a - 20)
      return { a, b }
    },
  },
]

export const findLevel = (id) => LEVELS.find((l) => l.id === id)

export const ACTIVITIES = {
  choose: { id: 'choose', title: 'Elegir', icon: '🎯', hint: 'Tocá el resultado correcto' },
  write: { id: 'write', title: 'Resolver', icon: '✏️', hint: 'Escribí el resultado' },
  missing: { id: 'missing', title: 'Número escondido', icon: '🧩', hint: '¿Qué número falta?' },
}
