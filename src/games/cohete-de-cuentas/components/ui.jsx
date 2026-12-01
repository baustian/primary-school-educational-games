export function SmallButton({ children, className = '', ...props }) {
  return (
    <button
      type="button"
      className={`bg-white border-2 border-emerald-200 hover:border-emerald-400 hover:bg-emerald-50 text-emerald-800 font-bold font-nunito rounded-full px-4 py-2 text-base transition-colors disabled:opacity-40 ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export function BigButton({ children, className = '', color = 'from-emerald-500 to-teal-600', ...props }) {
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
    <div className={`bg-white rounded-3xl shadow-xl border-4 border-emerald-100 p-5 sm:p-8 ${className}`}>{children}</div>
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
  { e: '🚀', x: -60, d: 120 },
  { e: '✨', x: -15, d: 60 },
  { e: '🌟', x: 30, d: 180 },
  { e: '🎉', x: 75, d: 40 },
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
