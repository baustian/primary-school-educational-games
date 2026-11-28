export function Page({ title, subtitle, children, wide = false }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-teal-50 px-4 py-8 sm:py-12">
      <div className={`${wide ? 'max-w-6xl' : 'max-w-xl'} mx-auto`}>
        {title && <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 font-nunito">{title}</h1>}
        {subtitle && <p className="text-gray-600 font-nunito mt-1">{subtitle}</p>}
        <div className={title || subtitle ? 'mt-6' : ''}>{children}</div>
      </div>
    </div>
  )
}

export function Card({ children, className = '' }) {
  return <div className={`bg-white rounded-3xl shadow-xl border-4 border-teal-600 p-6 sm:p-8 ${className}`}>{children}</div>
}

const inputClass =
  'w-full px-4 py-2.5 text-base border-2 border-gray-300 rounded-xl font-nunito focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-200 bg-white'

export function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="block text-sm font-bold text-gray-700 font-nunito mb-1">{label}</span>
      {children}
      {hint && <span className="block text-xs text-gray-500 font-nunito mt-1">{hint}</span>}
    </label>
  )
}

export function TextInput(props) {
  return <input {...props} className={inputClass} />
}

export function Select({ options, placeholder = 'Elegí…', ...props }) {
  return (
    <select {...props} className={inputClass}>
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  )
}

export function PrimaryButton({ children, className = '', ...props }) {
  return (
    <button
      {...props}
      className={`w-full bg-gradient-to-r from-red-600 to-red-700 text-white font-bold py-3 px-6 rounded-2xl text-lg font-nunito shadow-lg hover:shadow-xl transition-all disabled:opacity-60 disabled:cursor-not-allowed ${className}`}
    >
      {children}
    </button>
  )
}

export function GoogleButton({ children = 'Ingresar con Google', ...props }) {
  return (
    <button
      type="button"
      {...props}
      className="w-full flex items-center justify-center gap-3 bg-white border-2 border-gray-300 hover:border-gray-400 hover:bg-gray-50 text-gray-800 font-bold py-3 px-6 rounded-2xl text-lg font-nunito shadow transition-all disabled:opacity-60"
    >
      <svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true">
        <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
        <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
        <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
        <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
      </svg>
      {children}
    </button>
  )
}

export function Alert({ tone = 'error', children }) {
  const tones = {
    error: 'bg-red-50 border-red-300 text-red-800',
    success: 'bg-green-50 border-green-300 text-green-800',
    info: 'bg-blue-50 border-blue-300 text-blue-800',
  }
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`border-2 rounded-xl px-4 py-3 text-sm font-nunito ${tones[tone]}`}>
      {children}
    </div>
  )
}
