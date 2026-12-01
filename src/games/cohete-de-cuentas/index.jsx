import { useEffect, useRef, useState } from 'react'
import EducationalInfoModal from '../../components/EducationalInfoModal.jsx'
import { games } from '../../data/games.js'
import { useAuth } from '../../hooks/useAuth'
import { useGameTracker } from '../../hooks/useGameTracker'
import { useUser } from '../../hooks/useUser'
import { ACTIVITIES, findLevel, LEVELS } from './data/levels.js'
import { GAME_ID, starsFor, useProgress } from './utils/progress.js'
import { buildReview, buildRound, mistakeKey, opText } from './utils/questions.js'
import { stopSpeaking } from './utils/speech.js'
import PlanetMap from './components/PlanetMap.jsx'
import RoundRunner from './components/RoundRunner.jsx'
import ResultScreen from './components/ResultScreen.jsx'
import { SmallButton } from './components/ui.jsx'

const ACTIVITY_ORDER = Object.keys(ACTIVITIES)

// Cada ronda tiene un id nuevo para que sus componentes se vuelvan a montar.
let runSeq = 0
const nextRunId = () => ++runSeq

export default function CoheteDeCuentas() {
  const { userName } = useUser()
  const { user } = useAuth()
  const userId = user?.id ?? null
  // Cada jugador tiene su propio progreso: se vuelve a montar si cambia la cuenta o el nombre.
  return <Game key={userId || `guest:${userName}`} userName={userName} userId={userId} />
}

function Game({ userName, userId }) {
  const { addScore } = useUser()
  const track = useGameTracker()
  const { progress, saveStars, recordAnswer } = useProgress(userName, userId)
  const [screen, setScreen] = useState({ name: 'map' })
  const gameData = games.find((g) => g.id === GAME_ID)
  const startedAt = useRef(0)

  useEffect(() => () => stopSpeaking(), [])
  useEffect(() => {
    startedAt.current = Date.now()
  }, [screen.runId])
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [screen.name, screen.runId])

  const goMap = () => {
    stopSpeaking()
    setScreen({ name: 'map' })
  }

  const startRound = (levelId, activity) => {
    stopSpeaking()
    setScreen({ name: 'round', levelId, activity, runId: nextRunId(), questions: buildRound(levelId, activity) })
  }

  const startReview = () => {
    stopSpeaking()
    setScreen({ name: 'round', review: true, runId: nextRunId(), questions: buildReview(progress) })
  }

  const finishRound = ({ correct, total, results }) => {
    const stars = starsFor(correct, total)
    if (!screen.review) saveStars(screen.levelId, screen.activity, stars)
    if (correct) addScore(correct)
    track({
      gameId: GAME_ID,
      activity: screen.review ? 'review' : `${screen.levelId}:${screen.activity}`,
      score: correct,
      correct,
      total,
      stars,
      startedAt: startedAt.current,
      details: {
        level: screen.levelId ?? null,
        activity: screen.activity ?? 'review',
        missed: results.filter((r) => !r.firstTry).map((r) => opText(r.q)),
      },
    })
    setScreen({ name: 'result', from: screen, stars, correct, total, results })
  }

  let content
  if (screen.name === 'map') {
    content = <PlanetMap progress={progress} userName={userName} onStart={startRound} onReview={startReview} />
  } else if (screen.name === 'round') {
    const level = screen.review ? null : findLevel(screen.levelId)
    const activity = screen.review ? null : ACTIVITIES[screen.activity]
    content = (
      <>
        <div className="flex items-center justify-between gap-3 mb-4">
          <SmallButton onClick={goMap} className="whitespace-nowrap shrink-0">
            ⬅️ Salir
          </SmallButton>
          <p className="text-base sm:text-xl font-extrabold text-emerald-700 font-nunito text-right leading-tight">
            {screen.review ? '🔁 Repaso' : `${level.icon} ${level.title} · ${activity.icon} ${activity.title}`}
          </p>
        </div>
        <RoundRunner
          key={screen.runId}
          questions={screen.questions}
          onAnswer={(q, firstTry) => recordAnswer(mistakeKey(q), firstTry)}
          onFinish={finishRound}
        />
      </>
    )
  } else if (screen.name === 'result') {
    const { from } = screen
    let onNext = null
    let nextLabel = null
    if (!from.review) {
      const nextActivity = ACTIVITY_ORDER[ACTIVITY_ORDER.indexOf(from.activity) + 1]
      const nextLevel = LEVELS[LEVELS.findIndex((l) => l.id === from.levelId) + 1]
      if (nextActivity) {
        onNext = () => startRound(from.levelId, nextActivity)
        nextLabel = `${ACTIVITIES[nextActivity].icon} ${ACTIVITIES[nextActivity].title}`
      } else if (nextLevel) {
        onNext = () => startRound(nextLevel.id, ACTIVITY_ORDER[0])
        nextLabel = `Planeta ${LEVELS.indexOf(nextLevel) + 1}: ${nextLevel.icon} ${nextLevel.title}`
      }
    }
    content = (
      <ResultScreen
        stars={screen.stars}
        correct={screen.correct}
        total={screen.total}
        results={screen.results}
        onAgain={from.review ? startReview : () => startRound(from.levelId, from.activity)}
        onNext={onNext}
        nextLabel={nextLabel}
        onBack={goMap}
      />
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 to-emerald-50">
      <EducationalInfoModal gameInfo={gameData?.educationalInfo} />
      <div className="max-w-3xl mx-auto px-4 py-6 sm:py-10">{content}</div>
    </div>
  )
}
