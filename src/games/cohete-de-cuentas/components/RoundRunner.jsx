import { useEffect, useRef, useState } from 'react'
import { useGame } from '../../../hooks/useGame'
import Question from './Question.jsx'

/** Corre una ronda de cuentas y avisa al terminar. */
export default function RoundRunner({ questions, onAnswer, onFinish }) {
  const { updateGameInfo, clearGameInfo } = useGame()
  const [index, setIndex] = useState(0)
  const [correct, setCorrect] = useState(0)
  const results = useRef([])

  // Contador en la barra superior del sitio.
  useEffect(() => {
    updateGameInfo({ name: 'Cohete de Cuentas', itemLabel: 'Cuenta', currentIndex: index, totalWords: questions.length, correctCount: correct })
  }, [index, correct, questions.length, updateGameInfo])
  useEffect(() => clearGameInfo, [clearGameInfo])

  const q = questions[index]

  const answer = (firstTry) => {
    if (results.current.length > index) return // doble toque en "Siguiente"
    onAnswer?.(q, firstTry)
    results.current.push({ q, firstTry })
    const nextCorrect = correct + (firstTry ? 1 : 0)
    setCorrect(nextCorrect)
    if (index + 1 < questions.length) {
      setIndex(index + 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      onFinish({ correct: nextCorrect, total: questions.length, results: results.current })
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3" aria-label={`Cuenta ${index + 1} de ${questions.length}`}>
        <div className="relative flex-1 h-4 rounded-full bg-gray-200">
          <div
            className="h-4 rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-all duration-500"
            style={{ width: `${(index / questions.length) * 100}%` }}
          />
          <span
            className="absolute -top-4 text-3xl transition-all duration-500 rotate-45"
            style={{ left: `calc(${(index / questions.length) * 100}% - 14px)` }}
            aria-hidden="true"
          >
            🚀
          </span>
        </div>
        <span className="text-2xl" aria-hidden="true">
          {q.level.icon}
        </span>
        <span className="text-lg font-extrabold text-gray-600 font-nunito whitespace-nowrap">
          {index + 1}/{questions.length}
        </span>
      </div>

      <Question key={index} q={q} onAnswer={answer} />
    </div>
  )
}
