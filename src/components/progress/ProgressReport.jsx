import { useEffect, useMemo, useState } from 'react'
import TimeChart from './TimeChart'
import { fetchAllProgress, fetchSessions } from '../../lib/progressStore'
import {
  activityLabel,
  byGame,
  filterSince,
  formatDate,
  formatDateTime,
  formatDuration,
  gameTitle,
  resultLabel,
  sinceFor,
  summarize,
  timeline,
} from '../../lib/progressStats'
import { ACTIVITIES, TOPICS } from '../../games/english-exam/data/topics'

const RANGES = [
  { days: 7, label: '7 días' },
  { days: 30, label: '30 días' },
  { days: 90, label: '3 meses' },
  { days: 0, label: 'Todo' },
]

export function RangeFilter({ value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Período">
      {RANGES.map((r) => (
        <button
          key={r.days}
          type="button"
          onClick={() => onChange(r.days)}
          aria-pressed={value === r.days}
          className={`px-4 py-1.5 rounded-full text-sm font-bold font-nunito border-2 transition-colors ${
            value === r.days ? 'bg-teal-600 border-teal-600 text-white' : 'bg-white border-gray-300 text-gray-700 hover:border-teal-500'
          }`}
        >
          {r.label}
        </button>
      ))}
    </div>
  )
}

export function StatTile({ label, value, hint }) {
  return (
    <div className="bg-white rounded-2xl border-2 border-gray-200 p-4">
      <p className="text-xs uppercase tracking-wide text-gray-500 font-nunito font-semibold">{label}</p>
      <p className="text-3xl font-extrabold text-gray-900 font-nunito tabular-nums mt-1">{value}</p>
      {hint && <p className="text-xs text-gray-500 font-nunito mt-1">{hint}</p>}
    </div>
  )
}

const Stars = ({ n }) => (
  <span aria-label={`${n || 0} de 3 estrellas`} className="tracking-tight">
    {[1, 2, 3].map((i) => (
      <span key={i} className={i <= (n || 0) ? '' : 'opacity-20 grayscale'}>
        ⭐
      </span>
    ))}
  </span>
)

function EnglishTopics({ data }) {
  if (!data) return null
  const topics = TOPICS.filter((t) => data.topics?.[t.id])
  if (!topics.length && !data.exam?.attempts) return null
  return (
    <section className="bg-white rounded-2xl border-2 border-gray-200 p-4 sm:p-5">
      <h3 className="font-bold text-gray-800 font-nunito mb-1">🇬🇧 Hello English! — temas</h3>
      {data.exam?.attempts > 0 && (
        <p className="text-sm text-gray-600 font-nunito mb-3">
          Examen de práctica: mejor resultado <strong>{data.exam.best ?? 0}</strong> · {data.exam.attempts}{' '}
          {data.exam.attempts === 1 ? 'intento' : 'intentos'}
        </p>
      )}
      <div className="overflow-x-auto">
        <table className="w-full text-sm font-nunito">
          <thead>
            <tr className="text-left text-gray-500 border-b">
              <th className="py-1.5 pr-3 font-semibold">Tema</th>
              {Object.values(ACTIVITIES).map((a) => (
                <th key={a.id} className="py-1.5 px-2 font-semibold text-center whitespace-nowrap">
                  {a.icon} {a.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {topics.map((t) => (
              <tr key={t.id} className="border-b border-gray-100">
                <td className="py-1.5 pr-3 whitespace-nowrap text-gray-800">
                  {t.icon} {t.es}
                </td>
                {Object.values(ACTIVITIES).map((a) => (
                  <td key={a.id} className="py-1.5 px-2 text-center whitespace-nowrap">
                    {data.topics[t.id][a.id] ? <Stars n={data.topics[t.id][a.id]} /> : <span className="text-gray-300">—</span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

/** Full progress report for one user (own dashboard, teacher and admin views). */
export default function ProgressReport({ userId }) {
  const [range, setRange] = useState(30)
  const [state, setState] = useState({ loading: true, error: null, sessions: [], progress: {} })

  useEffect(() => {
    let cancelled = false
    Promise.all([fetchSessions(userId), fetchAllProgress(userId)])
      .then(([sessions, progress]) => !cancelled && setState({ loading: false, error: null, sessions, progress }))
      .catch((error) => !cancelled && setState({ loading: false, error, sessions: [], progress: {} }))
    return () => {
      cancelled = true
    }
  }, [userId])

  const view = useMemo(() => {
    const filtered = filterSince(state.sessions, sinceFor(range))
    return {
      filtered,
      summary: summarize(filtered),
      buckets: timeline(filtered, range),
      games: byGame(filtered),
      recent: [...filtered].reverse().slice(0, 15),
    }
  }, [state.sessions, range])

  if (state.loading) return <p className="text-gray-500 font-nunito py-8 text-center">Cargando progreso…</p>
  if (state.error)
    return (
      <p className="text-red-700 bg-red-50 border-2 border-red-200 rounded-xl p-4 font-nunito">
        No se pudo cargar el progreso. Revisá la conexión y probá de nuevo.
      </p>
    )

  const { summary, buckets, games: perGame, recent } = view
  const perDay = range && range <= 31
  const englishData = state.progress['english-exam']?.data

  return (
    <div className="space-y-5">
      <RangeFilter value={range} onChange={setRange} />

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <StatTile label="Partidas" value={summary.sessions} />
        <StatTile label="Tiempo jugado" value={formatDuration(summary.seconds)} />
        <StatTile label="Aciertos" value={summary.accuracy == null ? '—' : `${summary.accuracy}%`} />
        <StatTile label="Días activos" value={summary.activeDays} />
        <StatTile
          label="Racha"
          value={`${summary.streak} ${summary.streak === 1 ? 'día' : 'días'}`}
          hint={summary.lastPlayed ? `Última vez: ${formatDate(summary.lastPlayed)}` : 'Todavía no jugó'}
        />
      </div>

      {summary.sessions === 0 ? (
        <p className="bg-yellow-50 border-2 border-yellow-200 rounded-2xl p-6 text-center text-gray-700 font-nunito">
          No hay partidas en este período. ¡A jugar! 🎮
        </p>
      ) : (
        <>
          <div className="grid lg:grid-cols-2 gap-4">
            <TimeChart title={perDay ? 'Partidas por día' : 'Partidas por semana'} data={buckets} valueKey="sessions" />
            <TimeChart title="Aciertos" data={buckets} valueKey="accuracy" type="line" maxValue={100} unit="%" />
          </div>

          <section className="bg-white rounded-2xl border-2 border-gray-200 p-4 sm:p-5">
            <h3 className="font-bold text-gray-800 font-nunito mb-2">Por juego</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm font-nunito">
                <thead>
                  <tr className="text-left text-gray-500 border-b">
                    <th className="py-1.5 pr-3 font-semibold">Juego</th>
                    <th className="py-1.5 px-2 font-semibold text-right">Partidas</th>
                    <th className="py-1.5 px-2 font-semibold text-right">Aciertos</th>
                    <th className="py-1.5 px-2 font-semibold text-right">Mejor puntaje</th>
                    <th className="py-1.5 px-2 font-semibold text-right">Tiempo</th>
                    <th className="py-1.5 pl-2 font-semibold text-right">Última vez</th>
                  </tr>
                </thead>
                <tbody>
                  {perGame.map((g) => (
                    <tr key={g.gameId} className="border-b border-gray-100">
                      <td className="py-1.5 pr-3 whitespace-nowrap text-gray-800">{gameTitle(g.gameId)}</td>
                      <td className="py-1.5 px-2 text-right tabular-nums">{g.sessions}</td>
                      <td className="py-1.5 px-2 text-right tabular-nums">{g.accuracy == null ? '—' : `${g.accuracy}%`}</td>
                      <td className="py-1.5 px-2 text-right tabular-nums">{g.bestScore ?? '—'}</td>
                      <td className="py-1.5 px-2 text-right whitespace-nowrap">{formatDuration(g.seconds)}</td>
                      <td className="py-1.5 pl-2 text-right whitespace-nowrap">{formatDate(g.lastPlayed)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      <EnglishTopics data={englishData} />

      {recent.length > 0 && (
        <section className="bg-white rounded-2xl border-2 border-gray-200 p-4 sm:p-5">
          <h3 className="font-bold text-gray-800 font-nunito mb-2">Actividad reciente</h3>
          <ul className="divide-y divide-gray-100">
            {recent.map((s) => (
              <li key={s.id} className="py-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 font-nunito text-sm">
                <span className="text-gray-800">
                  <strong>{gameTitle(s.game_id)}</strong>
                  {activityLabel(s) && <span className="text-gray-600"> · {activityLabel(s)}</span>}
                </span>
                <span className="text-gray-600 whitespace-nowrap">
                  {resultLabel(s)} · {formatDateTime(s.played_at)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
