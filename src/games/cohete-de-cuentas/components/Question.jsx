import { useEffect, useEffectEvent, useState } from 'react'
import { ACTIVITIES } from '../data/levels.js'
import { answerOf, chooseOptions, opSentence, questionSentence } from '../utils/questions.js'
import { randomPraise, speak } from '../utils/speech.js'
import Aid from './Aid.jsx'
import Keypad from './Keypad.jsx'
import Operation from './Operation.jsx'
import { BigButton, Burst, SmallButton } from './ui.jsx'

/**
 * Una cuenta. Al equivocarse aparece la ayuda visual; después de 2 intentos (elegir)
 * o 3 (escribir) se muestra la respuesta, para no trabarse.
 */
export default function Question({ q, onAnswer }) {
  const answer = answerOf(q)
  const choosing = q.activity === 'choose'
  const maxTries = choosing ? 2 : 3
  const vertical = q.level.columns && q.hide === 'result'
  const maxLength = vertical ? Math.max(String(q.a).length, String(q.b).length, String(q.result).length) : 4

  const [options] = useState(() => (choosing ? chooseOptions(q) : []))
  const [input, setInput] = useState('')
  const [wrong, setWrong] = useState([])
  const [status, setStatus] = useState('asking') // asking | solved | revealed
  const [shake, setShake] = useState(false)
  const [showAid, setShowAid] = useState(false)
  const asking = status === 'asking'

  useEffect(() => {
    const t = setTimeout(() => speak(questionSentence(q)), 350)
    return () => clearTimeout(t)
  }, [q])

  const submit = (value) => {
    if (!asking || value === '') return
    const n = Number(value)
    if (n === answer) {
      setStatus('solved')
      speak([randomPraise(), opSentence(q)])
      return
    }
    const nextWrong = [...wrong, n]
    setWrong(nextWrong)
    setInput('')
    setShake(true)
    setTimeout(() => setShake(false), 500)
    setShowAid(true)
    if (nextWrong.length >= maxTries) {
      setStatus('revealed')
      speak(`Mirá: ${opSentence(q)}`)
    } else {
      speak(`${n} no. Probá otra vez, mirá la ayuda`)
    }
  }

  const typeDigit = (d) => setInput((v) => (v.length >= maxLength ? v : v === '0' ? d : v + d))
  const deleteDigit = () => setInput((v) => v.slice(0, -1))
  const next = () => onAnswer(wrong.length === 0)

  // Teclado de la computadora: números, borrar, Enter.
  const onKey = useEffectEvent((e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      if (!asking) next()
      else if (!choosing) submit(input)
    } else if (asking && !choosing && /^\d$/.test(e.key)) typeDigit(e.key)
    else if (asking && !choosing && e.key === 'Backspace') deleteDigit()
  })
  useEffect(() => {
    const handler = (e) => onKey(e)
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const activity = ACTIVITIES[q.activity]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-center gap-3">
        <p className="text-xl sm:text-2xl font-bold text-gray-700 font-nunito text-center">
          {activity.icon} {activity.hint}
        </p>
        <button
          type="button"
          onClick={() => speak(questionSentence(q))}
          className="text-3xl hover:scale-110 transition-transform"
          aria-label="Escuchar la cuenta"
          title="Escuchar la cuenta"
        >
          🔊
        </button>
      </div>

      <div className="relative bg-white rounded-3xl shadow-xl border-4 border-emerald-100 px-4 py-6 sm:py-8">
        {status === 'solved' && <Burst />}
        <Operation q={q} input={input} status={status} shake={shake} />
      </div>

      {asking && choosing && (
        <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
          {options.map((n) => {
            const isWrong = wrong.includes(n)
            return (
              <button
                key={n}
                type="button"
                onClick={() => submit(String(n))}
                disabled={isWrong}
                className={`rounded-2xl border-b-8 py-4 text-4xl sm:text-5xl font-extrabold font-nunito tabular-nums shadow-md transition-all ${
                  isWrong
                    ? 'bg-gray-200 border-gray-300 text-gray-400 line-through'
                    : 'bg-yellow-300 border-yellow-600 text-gray-800 hover:scale-105 active:scale-95'
                }`}
              >
                {n}
              </button>
            )
          })}
        </div>
      )}

      {asking && !choosing && (
        <Keypad onDigit={typeDigit} onDelete={deleteDigit} onSubmit={() => submit(input)} canSubmit={input !== ''} />
      )}

      {asking && !showAid && (
        <div className="flex justify-center">
          <SmallButton onClick={() => setShowAid(true)}>💡 Necesito ayuda</SmallButton>
        </div>
      )}

      {!asking && (
        <div className="flex flex-col items-center gap-4 animate-pop">
          <p className={`text-2xl sm:text-3xl font-extrabold font-nunito text-center ${status === 'solved' ? 'text-green-700' : 'text-amber-700'}`}>
            {status === 'solved' ? (wrong.length ? '¡Bien! Lo lograste 💪' : '¡Muy bien! 🎉') : `Era ${answer}. ¡La próxima sale! 💪`}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <BigButton color="from-sky-400 to-blue-500" onClick={() => speak(opSentence(q))}>
              🔊 Escuchar
            </BigButton>
            <BigButton color="from-green-500 to-emerald-600" onClick={next}>
              Siguiente ➡️
            </BigButton>
          </div>
        </div>
      )}

      {showAid && <Aid q={q} />}
    </div>
  )
}
