import { useEffect, useState } from 'react'
import { randomPraise, speak } from '../utils/speech.js'
import { useSyllableReader } from '../utils/useSyllableReader.js'
import { BigButton, Burst, ColoredWord, Machine } from './ui.jsx'

const OPTIONS = [1, 2, 3, 4, 5]

/** ¿Cuántas sílabas tiene? Se dice la palabra aplaudiendo y se elige la cantidad. */
export default function CountSyllables({ item, onAnswer }) {
  const { syllables } = item
  const word = syllables.join('')
  const [wrong, setWrong] = useState([])
  const [shaking, setShaking] = useState(null)
  const [solved, setSolved] = useState(false)
  const [active, readSyllables] = useSyllableReader(syllables)
  // Después de dos errores se muestra la respuesta, para no trabarse.
  const done = solved || wrong.length >= 2

  useEffect(() => {
    const t = setTimeout(() => speak(word), 350)
    return () => clearTimeout(t)
  }, [word])

  const choose = (n) => {
    if (done || wrong.includes(n)) return
    if (n === syllables.length) {
      setSolved(true)
      readSyllables(randomPraise())
      return
    }
    const nextWrong = [...wrong, n]
    setWrong(nextWrong)
    setShaking(n)
    setTimeout(() => setShaking(null), 500)
    if (nextWrong.length >= 2) readSyllables(`Tiene ${syllables.length} sílabas`)
    else speak(`${n} no. Probá otra vez`)
  }

  return (
    <div className="space-y-6">
      <Machine emoji={item.emoji} onListen={() => speak(word)} onSlow={() => speak(word, { rate: 0.55 })} />

      {done ? (
        <div className="relative flex flex-col items-center gap-4 animate-pop">
          {solved && <Burst />}
          <ColoredWord syllables={syllables} active={active} />
          <p className="text-4xl" aria-hidden="true">
            {syllables.map((_, i) => (
              <span key={i} className={`inline-block transition-transform ${i === active ? 'scale-150' : ''}`}>
                👏
              </span>
            ))}
          </p>
          <p className={`text-2xl font-bold font-nunito ${solved ? 'text-green-700' : 'text-gray-700'}`}>
            {solved ? '¡Muy bien! ' : ''}Tiene {syllables.length} sílabas.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <BigButton color="from-amber-400 to-orange-500" onClick={() => readSyllables()}>
              👏 Otra vez
            </BigButton>
            <BigButton color="from-green-500 to-emerald-600" onClick={() => onAnswer(wrong.length === 0)}>
              Siguiente ➡️
            </BigButton>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-center text-xl sm:text-2xl font-bold text-gray-700 font-nunito">
            Decí la palabra aplaudiendo 👏 ¿Cuántos aplausos son?
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {OPTIONS.map((n) => {
              const isWrong = wrong.includes(n)
              return (
                <button
                  key={n}
                  type="button"
                  onClick={() => choose(n)}
                  disabled={isWrong}
                  className={`w-24 sm:w-28 rounded-2xl border-b-8 py-3 font-nunito shadow-md transition-all ${
                    shaking === n ? 'animate-shake' : ''
                  } ${
                    isWrong
                      ? 'bg-gray-200 border-gray-300 text-gray-400'
                      : 'bg-yellow-300 border-yellow-600 text-gray-800 hover:scale-105 active:scale-95'
                  }`}
                >
                  <span className="block text-4xl font-extrabold">{n}</span>
                  <span className="block text-xs leading-tight whitespace-nowrap tracking-tighter" aria-hidden="true">
                    {'👏'.repeat(n)}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
