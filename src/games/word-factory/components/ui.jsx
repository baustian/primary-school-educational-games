import { useLowercase } from '../utils/progress.js'

// Colores para distinguir cada sílaba de la palabra terminada.
const SYLLABLE_COLORS = [
  'bg-red-100 border-red-400 text-red-700',
  'bg-sky-100 border-sky-400 text-sky-700',
  'bg-amber-100 border-amber-400 text-amber-700',
  'bg-green-100 border-green-400 text-green-700',
  'bg-purple-100 border-purple-400 text-purple-700',
]

// Texto de la fábrica en MAYÚSCULA (imprenta) o minúscula, según la configuración.
export function Txt({ children }) {
  const lower = useLowercase()
  return lower && typeof children === 'string' ? children.toLowerCase() : children
}

export function SmallButton({ children, className = '', ...props }) {
  return (
    <button
      type="button"
      className={`bg-white border-2 border-red-200 hover:border-red-400 hover:bg-red-50 text-red-700 font-bold font-nunito rounded-full px-4 py-2 text-base transition-colors disabled:opacity-40 ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export function BigButton({ children, className = '', color = 'from-red-600 to-red-700', ...props }) {
  return (
    <button
      type="button"
      className={`bg-gradient-to-r ${color} text-white font-extrabold font-nunito rounded-2xl px-8 py-4 text-2xl shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95 transition-all duration-200 disabled:opacity-40 disabled:hover:scale-100 ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export function Card({ children, className = '' }) {
  return (
    <div className={`bg-white rounded-3xl shadow-xl border-4 border-red-100 p-5 sm:p-8 ${className}`}>{children}</div>
  )
}

export function Stars({ value = 0, size = 'text-2xl' }) {
  return (
    <span className={`${size} whitespace-nowrap`} aria-label={`${value} de 3 estrellas`}>
      {[1, 2, 3].map((n) => (
        <span key={n} className={n <= value ? '' : 'opacity-25 grayscale'}>
          ⭐
        </span>
      ))}
    </span>
  )
}

const BURST = [
  { e: '⭐', x: -110, d: 0 },
  { e: '🎉', x: -60, d: 120 },
  { e: '✨', x: -15, d: 60 },
  { e: '🌟', x: 30, d: 180 },
  { e: '🎈', x: 75, d: 40 },
  { e: '⭐', x: 115, d: 140 },
]

export function Burst() {
  return (
    <div className="pointer-events-none absolute left-1/2 top-1/2 z-10" aria-hidden="true">
      {BURST.map((b, i) => (
        <span
          key={i}
          className="absolute text-4xl animate-rise"
          style={{ left: b.x, animationDelay: `${b.d}ms`, opacity: 0 }}
        >
          {b.e}
        </span>
      ))}
    </div>
  )
}

// La palabra terminada, con cada sílaba de un color (la sílaba `active` se resalta).
export function ColoredWord({ syllables, active = -1, size = 'text-4xl sm:text-5xl' }) {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {syllables.map((s, i) => (
        <span
          key={i}
          className={`${SYLLABLE_COLORS[i % SYLLABLE_COLORS.length]} ${size} border-4 rounded-2xl px-3 py-1 font-extrabold font-nunito transition-transform duration-200 ${
            i === active ? 'scale-125 shadow-lg' : ''
          }`}
        >
          <Txt>{s}</Txt>
        </span>
      ))}
    </div>
  )
}

// La "máquina" de la fábrica con el dibujo de la palabra y botones para escucharla.
export function Machine({ emoji, onListen, onSlow, children }) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative bg-gradient-to-b from-slate-200 to-slate-300 rounded-[2rem] border-4 border-slate-400 px-10 pt-8 pb-5 shadow-lg">
        {/* chimeneas */}
        <div className="absolute -top-6 left-8 w-6 h-6 bg-slate-400 rounded-t-md" aria-hidden="true" />
        <div className="absolute -top-9 right-10 w-6 h-9 bg-slate-400 rounded-t-md" aria-hidden="true" />
        <div className="bg-white rounded-2xl border-4 border-slate-400 w-40 h-40 sm:w-48 sm:h-48 flex items-center justify-center shadow-inner">
          <span className="text-8xl sm:text-9xl select-none" role="img" aria-label="dibujo de la palabra">
            {emoji}
          </span>
        </div>
        <div className="flex justify-center gap-2 mt-4">
          <SmallButton onClick={onListen} title="Escuchar la palabra">
            🔊 Escuchar
          </SmallButton>
          <SmallButton onClick={onSlow} title="Escuchar despacio, sílaba por sílaba">
            🐢 Despacio
          </SmallButton>
        </div>
      </div>
      {children}
    </div>
  )
}
