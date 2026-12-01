import { useEffect, useRef, useState } from 'react'
import { useGame } from '../../../hooks/useGame'
import BuildWord from './BuildWord.jsx'
import CountSyllables from './CountSyllables.jsx'

/** Corre una ronda de preguntas ({ item, level, activity }) y avisa al terminar. */
export default function RoundRunner({ questions, onAnswer, onFinish }) {
  const { updateGameInfo, clearGameInfo } = useGame()
  const [index, setIndex] = useState(0)
  const [correct, setCorrect] = useState(0)
  const results = useRef([])

  // Contador en la barra superior del sitio.
  useEffect(() => {
    updateGameInfo({ name: 'Fábrica de Palabras', currentIndex: index, totalWords: questions.length, correctCount: correct })
  }, [index, correct, questions.length, updateGameInfo])
  useEffect(() => clearGameInfo, [clearGameInfo])

  const q = questions[index]

  const answer = (firstTry) => {
    onAnswer?.(q, firstTry)
    results.current.push({ item: q.item, firstTry })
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
      <div className="flex items-center gap-3" aria-label={`Palabra ${index + 1} de ${questions.length}`}>
        <div className="flex-1 flex gap-1.5">
          {questions.map((_, i) => (
            <div
              key={i}
              className={`h-3 flex-1 rounded-full transition-colors ${
                i < index ? 'bg-green-500' : i === index ? 'bg-red-500' : 'bg-gray-200'
              }`}
            />
          ))}
        </div>
        <span className="text-lg font-extrabold text-gray-600 font-nunito whitespace-nowrap">
          {index + 1}/{questions.length}
        </span>
      </div>

      {q.activity === 'count' ? (
        <CountSyllables key={index} item={q.item} onAnswer={answer} />
      ) : (
        <BuildWord key={index} item={q.item} level={q.level} onAnswer={answer} />
      )}
    </div>
  )
}
