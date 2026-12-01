import { ACTIVITIES, LEVELS } from '../data/words.js'
import { speak } from '../utils/speech.js'
import { SmallButton, Stars, Txt } from './ui.jsx'

const ACTIVITY_IDS = Object.keys(ACTIVITIES)

/** Pantalla principal: las estaciones de la fábrica, de la más fácil a la más difícil. */
export default function StationMap({ progress, userName, onStart, onReview, onToggleCase }) {
  const greeting = `¡Hola${userName ? ` ${userName}` : ''}! Te damos la bienvenida a la Fábrica de Palabras. Elegí una estación para armar palabras con sílabas.`
  const lower = progress.settings.lowercase
  const reviewCount = Object.keys(progress.mistakes).length

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3">
        <button
          type="button"
          className="text-6xl hover:scale-110 transition-transform"
          onClick={() => speak(greeting)}
          aria-label="Escuchar el saludo"
        >
          🏭
        </button>
        <div className="flex-1 bg-white border-4 border-red-200 rounded-3xl px-5 py-4">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-red-600 font-nunito">Fábrica de Palabras</h1>
          <p className="text-lg text-gray-600 font-nunito">
            ¡Hola{userName ? ` ${userName}` : ''}! Elegí una estación y armá palabras con sílabas. Empezá por la 1 y
            andá subiendo 🚀
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {LEVELS.map((level, i) => {
          const stars = progress.levels[level.id] || {}
          const complete = ACTIVITY_IDS.every((a) => stars[a] === 3)
          return (
            <div key={level.id} className={`rounded-3xl p-4 sm:p-5 text-white shadow-lg bg-gradient-to-br ${level.color}`}>
              <div className="flex items-center gap-4">
                <div className="relative shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/25 flex items-center justify-center text-4xl sm:text-5xl">
                  {level.icon}
                  <span className="absolute -top-2 -left-2 w-8 h-8 rounded-full bg-white text-gray-800 text-lg font-extrabold flex items-center justify-center shadow">
                    {i + 1}
                  </span>
                  {complete && <span className="absolute -bottom-2 -right-2 text-2xl">🏅</span>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-2xl font-extrabold font-nunito leading-tight">{level.title}</p>
                  <p className="text-base font-nunito opacity-90">{level.subtitle}</p>
                  <p className="text-lg font-extrabold font-nunito tracking-wide opacity-90">
                    <Txt>{level.example}</Txt>
                  </p>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-3 mt-4">
                {ACTIVITY_IDS.map((activityId) => {
                  const activity = ACTIVITIES[activityId]
                  return (
                    <button
                      key={activityId}
                      type="button"
                      onClick={() => onStart(level.id, activityId)}
                      className="flex items-center justify-between gap-2 bg-white text-gray-800 rounded-2xl px-4 py-3 shadow hover:scale-[1.03] active:scale-95 transition-transform"
                    >
                      <span className="text-lg font-extrabold font-nunito text-left">
                        {activity.icon} {activity.title}
                      </span>
                      <Stars value={stars[activityId] || 0} size="text-lg" />
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      <button
        type="button"
        onClick={onReview}
        className="w-full rounded-3xl p-5 text-left bg-gradient-to-br from-red-600 to-red-700 text-white shadow-lg hover:scale-[1.02] transition-all"
      >
        <p className="text-2xl sm:text-3xl font-extrabold font-nunito">🔁 Repaso</p>
        <p className="text-lg font-nunito opacity-90">
          {reviewCount
            ? `Palabras de todas las estaciones, con más práctica en las ${reviewCount} que más costaron.`
            : 'Palabras mezcladas de todas las estaciones.'}
        </p>
      </button>

      <div className="flex justify-center">
        <SmallButton onClick={onToggleCase}>
          {lower ? '🔠 Usar MAYÚSCULAS' : '🔡 Usar minúsculas'}
        </SmallButton>
      </div>
    </div>
  )
}
