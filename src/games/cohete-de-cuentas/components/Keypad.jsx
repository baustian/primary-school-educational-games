const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok']

/** Teclado numérico grande para dedos chicos. */
export default function Keypad({ onDigit, onDelete, onSubmit, canSubmit }) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-3 max-w-xs mx-auto" role="group" aria-label="Teclado de números">
      {KEYS.map((key) => {
        if (key === 'del') {
          return (
            <button
              key={key}
              type="button"
              onClick={onDelete}
              aria-label="Borrar"
              className="rounded-2xl border-b-8 border-gray-400 bg-gray-200 py-3 text-3xl font-extrabold text-gray-700 shadow-md hover:scale-105 active:scale-95 transition-transform"
            >
              ⌫
            </button>
          )
        }
        if (key === 'ok') {
          return (
            <button
              key={key}
              type="button"
              onClick={onSubmit}
              disabled={!canSubmit}
              aria-label="Listo"
              className="rounded-2xl border-b-8 border-green-700 bg-green-500 py-3 text-3xl font-extrabold text-white shadow-md hover:scale-105 active:scale-95 transition-transform disabled:opacity-40 disabled:hover:scale-100"
            >
              ✔
            </button>
          )
        }
        return (
          <button
            key={key}
            type="button"
            onClick={() => onDigit(key)}
            className="rounded-2xl border-b-8 border-yellow-600 bg-yellow-300 py-3 text-4xl font-extrabold font-nunito text-gray-800 shadow-md hover:scale-105 active:scale-95 transition-transform"
          >
            {key}
          </button>
        )
      })}
    </div>
  )
}
