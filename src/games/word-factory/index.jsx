import { useEffect, useRef, useState } from 'react'
import EducationalInfoModal from '../../components/EducationalInfoModal.jsx'
import { games } from '../../data/games.js'
import { useAuth } from '../../hooks/useAuth'
import { useGameTracker } from '../../hooks/useGameTracker'
import { useUser } from '../../hooks/useUser'
import { ACTIVITIES, findLevel, LEVELS, WORDS_PER_ROUND, wordOf } from './data/words.js'
import { CaseContext, starsFor, useProgress } from './utils/progress.js'
import { ALL_WORDS, pickWords } from './utils/syllables.js'
import { stopSpeaking } from './utils/speech.js'
import StationMap from './components/StationMap.jsx'
import RoundRunner from './components/RoundRunner.jsx'
import ResultScreen from './components/ResultScreen.jsx'
import { SmallButton } from './components/ui.jsx'

const ACTIVITY_ORDER = Object.keys(ACTIVITIES)

// Cada ronda tiene un id nuevo para que sus componentes se vuelvan a montar.
let runSeq = 0
const nextRunId = () => ++runSeq

function buildRound(levelId, activity, mistakes) {
  const level = findLevel(levelId)
  return pickWords(level.words, WORDS_PER_ROUND, mistakes).map((item) => ({ item, level, activity }))
}

// Repaso: palabras de todas las estaciones, más seguido las que costaron; casi todo para armar.
function buildReview(mistakes) {
  const byWord = new Map(ALL_WORDS.map((entry) => [wordOf(entry.item), entry]))
  return pickWords(
    ALL_WORDS.map((entry) => entry.item),
    WORDS_PER_ROUND,
    mistakes,
  ).map((item, i) => ({ item, level: byWord.get(wordOf(item)).level, activity: i % 4 === 3 ? 'count' : 'build' }))
}

export default function WordFactory() {
  const { userName } = useUser()
  const { user } = useAuth()
  const userId = user?.id ?? null
  // Cada jugador tiene su propio progreso: se vuelve a montar si cambia la cuenta o el nombre.
  return <Game key={userId || `guest:${userName}`} userName={userName} userId={userId} />
}

function Game({ userName, userId }) {
  const { addScore } = useUser()
  const track = useGameTracker()
  const { progress, saveStars, recordAnswer, setSetting } = useProgress(userName, userId)
  const [screen, setScreen] = useState({ name: 'map' })
  const gameData = games.find((g) => g.id === 'word-factory')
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
    setScreen({
      name: 'round',
      levelId,
      activity,
      runId: nextRunId(),
      questions: buildRound(levelId, activity, progress.mistakes),
    })
  }

  const startReview = () => {
    stopSpeaking()
    setScreen({ name: 'round', review: true, runId: nextRunId(), questions: buildReview(progress.mistakes) })
  }

  const finishRound = ({ correct, total, results }) => {
    const stars = starsFor(correct, total)
    if (!screen.review) saveStars(screen.levelId, screen.activity, stars)
    if (correct) addScore(correct)
    track({
      gameId: 'word-factory',
      activity: screen.review ? 'review' : `${screen.levelId}:${screen.activity}`,
      score: correct,
      correct,
      total,
      stars,
      startedAt: startedAt.current,
      details: {
        level: screen.levelId ?? null,
        activity: screen.activity ?? 'review',
        missed: results.filter((r) => !r.firstTry).map((r) => wordOf(r.item)),
      },
    })
    setScreen({ name: 'result', from: screen, stars, correct, total, results })
  }

  let content
  if (screen.name === 'map') {
    content = (
      <StationMap
        progress={progress}
        userName={userName}
        onStart={startRound}
        onReview={startReview}
        onToggleCase={() => setSetting('lowercase', !progress.settings.lowercase)}
      />
    )
  } else if (screen.name === 'round') {
    const level = screen.review ? null : findLevel(screen.levelId)
    const activity = screen.review ? null : ACTIVITIES[screen.activity]
    content = (
      <>
        <div className="flex items-center justify-between gap-3 mb-4">
          <SmallButton onClick={goMap} className="whitespace-nowrap shrink-0">
            ⬅️ Salir
          </SmallButton>
          <p className="text-base sm:text-xl font-extrabold text-red-700 font-nunito text-right leading-tight">
            {screen.review ? '🔁 Repaso' : `${level.icon} ${level.title} · ${activity.icon} ${activity.title}`}
          </p>
        </div>
        <RoundRunner
          key={screen.runId}
          questions={screen.questions}
          onAnswer={(q, firstTry) => recordAnswer(wordOf(q.item), firstTry)}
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
        nextLabel = `Estación ${LEVELS.indexOf(nextLevel) + 1}: ${nextLevel.icon} ${nextLevel.title}`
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
    <CaseContext.Provider value={progress.settings.lowercase}>
      <div className="min-h-screen bg-gradient-to-b from-red-50 to-orange-50">
        <EducationalInfoModal gameInfo={gameData?.educationalInfo} />
        <div className="max-w-3xl mx-auto px-4 py-6 sm:py-10">{content}</div>
      </div>
    </CaseContext.Provider>
  )
}
