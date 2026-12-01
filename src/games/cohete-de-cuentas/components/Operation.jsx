import { answerOf, OP_SYMBOL } from '../utils/questions.js'

const PLACES = [
  { short: 'U', name: 'unidades', tint: 'bg-sky-50', text: 'text-sky-700' },
  { short: 'D', name: 'decenas', tint: 'bg-amber-50', text: 'text-amber-700' },
  { short: 'C', name: 'centenas', tint: 'bg-rose-50', text: 'text-rose-700' },
  { short: 'UM', name: 'unidades de mil', tint: 'bg-violet-50', text: 'text-violet-700' },
]

const digitsOf = (n, width) => String(n).padStart(width, ' ').split('')

// El lugar de la respuesta: lo que se va escribiendo, "?" o la respuesta final.
function slotStyle(status) {
  if (status === 'solved') return 'border-green-500 bg-green-50 text-green-700'
  if (status === 'revealed') return 'border-amber-400 bg-amber-50 text-amber-700'
  return 'border-emerald-400 border-dashed bg-white text-gray-800'
}

/** La cuenta en una línea: 23 + 45 = ? (o 23 + ? = 68). */
export function HorizontalOperation({ q, input, status, shake }) {
  const done = status !== 'asking'
  const value = done ? answerOf(q) : input || '?'
  const part = (key) =>
    q.hide === key ? (
      <span
        className={`inline-flex min-w-[2.2ch] justify-center rounded-2xl border-4 px-2 ${slotStyle(status)} ${
          shake ? 'animate-shake' : ''
        } ${!done && !input ? 'text-gray-300' : ''}`}
      >
        {value}
      </span>
    ) : (
      <span>{q[key]}</span>
    )

  return (
    <div
      className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-5xl sm:text-7xl font-extrabold font-nunito text-gray-800 tabular-nums"
      aria-live="polite"
    >
      {part('a')}
      <span className="text-emerald-600">{OP_SYMBOL[q.op]}</span>
      {part('b')}
      <span className="text-gray-400">=</span>
      {part('result')}
    </div>
  )
}

/** La cuenta "en columna", con unidades, decenas y centenas bien alineadas. */
export function VerticalOperation({ q, input, status, shake }) {
  const done = status !== 'asking'
  const width = Math.max(String(q.a).length, String(q.b).length, String(q.result).length)
  const places = PLACES.slice(0, width).reverse()
  const resultDigits = done ? digitsOf(q.result, width) : digitsOf(input, width)
  const cols = { gridTemplateColumns: `auto repeat(${width}, minmax(0, 1fr))` }
  const cell = 'flex items-center justify-center h-16 sm:h-20 w-12 sm:w-16'

  return (
    <div className="flex justify-center" aria-live="polite">
      <div
        className="grid gap-x-1 text-5xl sm:text-6xl font-extrabold font-nunito text-gray-800 tabular-nums"
        style={cols}
      >
        <span />
        {places.map((p) => (
          <span key={p.short} className={`${p.tint} ${p.text} rounded-t-xl text-center text-lg sm:text-xl py-1`} title={p.name}>
            {p.short}
          </span>
        ))}

        <span className={cell} />
        {digitsOf(q.a, width).map((d, i) => (
          <span key={i} className={`${cell} ${places[i].tint}`}>
            {d}
          </span>
        ))}

        <span className={`${cell} text-emerald-600`}>{OP_SYMBOL[q.op]}</span>
        {digitsOf(q.b, width).map((d, i) => (
          <span key={i} className={`${cell} ${places[i].tint}`}>
            {d}
          </span>
        ))}

        <span className="col-span-full h-1.5 bg-gray-700 rounded-full my-1" />

        <span className={cell} />
        {resultDigits.map((d, i) => (
          <span key={i} className={`${places[i].tint} rounded-b-xl p-1`}>
            <span
              className={`flex items-center justify-center h-14 sm:h-[4.5rem] w-full rounded-xl border-4 ${slotStyle(status)} ${
                shake ? 'animate-shake' : ''
              }`}
            >
              {d.trim()}
            </span>
          </span>
        ))}
      </div>
    </div>
  )
}

export default function Operation({ q, ...props }) {
  const vertical = q.level.columns && q.hide === 'result'
  return vertical ? <VerticalOperation q={q} {...props} /> : <HorizontalOperation q={q} {...props} />
}
