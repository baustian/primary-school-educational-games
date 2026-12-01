import { useEffect } from 'react'
import { useUser } from '../../../hooks/useUser'
import { speak } from '../utils/speech.js'
import { BigButton, Card, SmallButton, Stars, Txt } from './ui.jsx'

const MESSAGES = {
  3: '¡Perfecto! Sos un genio de las sílabas',
  2: '¡Muy bien! Ya casi',
  1: '¡Buen intento! Practicando sale',
}

export default function ResultScreen({ stars, correct, total, results, onAgain, onNext, nextLabel, onBack }) {
  const { totalScore } = useUser()
  const message = MESSAGES[stars]

  useEffect(() => {
    speak(message)
  }, [message])

  return (
    <Card className="text-center space-y-6 animate-pop">
      <div className="text-8xl">{stars === 3 ? '🏆' : stars === 2 ? '🎉' : '💪'}</div>
      <Stars value={stars} size="text-5xl" />
      <h2 className="text-3xl sm:text-4xl font-extrabold text-red-600 font-nunito">{message}</h2>
      <p className="text-xl text-gray-700 font-nunito">
        Saliste bien a la primera en <strong>{correct}</strong> de <strong>{total}</strong> palabras.
      </p>

      <div className="flex flex-wrap justify-center gap-2">
        {results.map(({ item, firstTry }, i) => (
          <button
            key={i}
            type="button"
            onClick={() => speak(item.syllables.join(''))}
            className={`rounded-2xl border-4 px-3 py-2 font-nunito font-extrabold text-lg ${
              firstTry ? 'border-green-300 bg-green-50 text-green-700' : 'border-amber-300 bg-amber-50 text-amber-700'
            }`}
            title={firstTry ? 'Bien a la primera' : 'Para practicar'}
          >
            {item.emoji} <Txt>{item.syllables.join('')}</Txt>
          </button>
        ))}
      </div>

      <p className="text-base text-gray-500 font-nunito">⭐ Puntos acumulados: {totalScore}</p>

      <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
        {onNext && (
          <BigButton color="from-green-500 to-emerald-600" onClick={onNext}>
            {nextLabel} ➡️
          </BigButton>
        )}
        <BigButton onClick={onAgain}>🔄 Otra vez</BigButton>
      </div>
      <SmallButton onClick={onBack}>🏭 Volver a la fábrica</SmallButton>
    </Card>
  )
}
