import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { supabase } from '../lib/supabase'
import { fetchSessions } from '../lib/progressStore'
import { filterSince, formatDate, sinceFor, summarize, timeline } from '../lib/progressStats'
import { ageFrom, fullName } from '../data/profileOptions'
import { Page } from '../components/AccountUI'
import { RangeFilter, StatTile } from '../components/progress/ProgressReport'
import TimeChart from '../components/progress/TimeChart'

const PROFILE_COLUMNS = 'id, email, display_name, first_name, last_name, avatar_url, birth_date, school_name, school_grade, school_division'

/** Students assigned to a teacher (admins viewing as teacher see their own assignments). */
async function fetchAssignedStudents(teacherId) {
  const { data, error } = await supabase
    .from('teacher_students')
    .select(`student:profiles!teacher_students_student_id_fkey(${PROFILE_COLUMNS})`)
    .eq('teacher_id', teacherId)
  if (error) throw error
  return (data || []).map((r) => r.student).filter(Boolean)
}

export default function TeacherDashboard() {
  const { user, displayName } = useAuth()
  const [range, setRange] = useState(30)
  const [query, setQuery] = useState('')
  const [state, setState] = useState({ loading: true, error: null, students: [], sessions: [] })

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const students = await fetchAssignedStudents(user.id)
        const sessions = await fetchSessions(
          students.map((s) => s.id),
          { since: sinceFor(365) },
        )
        if (!cancelled) setState({ loading: false, error: null, students, sessions })
      } catch (error) {
        if (!cancelled) setState({ loading: false, error, students: [], sessions: [] })
      }
    })()
    return () => {
      cancelled = true
    }
  }, [user.id])

  const view = useMemo(() => {
    const since = sinceFor(range)
    const weekAgo = sinceFor(7)
    const inRange = filterSince(state.sessions, since)
    const byStudent = new Map(state.students.map((s) => [s.id, []]))
    for (const s of inRange) byStudent.get(s.user_id)?.push(s)
    const allByStudent = new Map(state.students.map((s) => [s.id, []]))
    for (const s of state.sessions) allByStudent.get(s.user_id)?.push(s)

    const rows = state.students
      .map((student) => {
        const all = allByStudent.get(student.id)
        return {
          student,
          summary: summarize(byStudent.get(student.id)),
          lastPlayed: all.length ? all[all.length - 1].played_at : null,
          thisWeek: filterSince(all, weekAgo).length,
        }
      })
      .sort((a, b) => fullName(a.student).localeCompare(fullName(b.student), 'es'))

    return {
      rows,
      class: summarize(inRange),
      activeStudents: rows.filter((r) => r.summary.sessions > 0).length,
      buckets: timeline(inRange, range),
    }
  }, [state, range])

  const q = query.trim().toLowerCase()
  const rows = q
    ? view.rows.filter((r) => `${fullName(r.student)} ${r.student.email} ${r.student.school_grade}`.toLowerCase().includes(q))
    : view.rows

  return (
    <Page wide title="👩‍🏫 Panel docente" subtitle={`Hola ${displayName}. Este es el progreso de tus alumnos.`}>
      {state.loading ? (
        <p className="text-gray-500 font-nunito py-8 text-center">Cargando alumnos…</p>
      ) : state.error ? (
        <p className="text-red-700 bg-red-50 border-2 border-red-200 rounded-xl p-4 font-nunito">No se pudieron cargar los datos.</p>
      ) : state.students.length === 0 ? (
        <div className="bg-white rounded-2xl border-2 border-gray-200 p-8 text-center font-nunito text-gray-700">
          <p className="text-5xl mb-3">🧑‍🎓</p>
          <p>Todavía no tenés alumnos asignados.</p>
          <p className="text-sm text-gray-500 mt-1">El administrador del sitio es quien asigna los alumnos a cada docente.</p>
        </div>
      ) : (
        <div className="space-y-5">
          <RangeFilter value={range} onChange={setRange} />

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <StatTile label="Alumnos" value={state.students.length} />
            <StatTile label="Jugaron en el período" value={view.activeStudents} hint={`de ${state.students.length}`} />
            <StatTile label="Partidas del grupo" value={view.class.sessions} />
            <StatTile label="Aciertos del grupo" value={view.class.accuracy == null ? '—' : `${view.class.accuracy}%`} />
          </div>

          <div className="grid lg:grid-cols-2 gap-4">
            <TimeChart
              title={range && range <= 31 ? 'Partidas del grupo por día' : 'Partidas del grupo por semana'}
              data={view.buckets}
              valueKey="sessions"
            />
            <TimeChart title="Aciertos del grupo" data={view.buckets} valueKey="accuracy" type="line" maxValue={100} unit="%" />
          </div>

          <section className="bg-white rounded-2xl border-2 border-gray-200 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <h2 className="font-bold text-gray-800 font-nunito">Alumnos</h2>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar alumno…"
                className="px-3 py-1.5 border-2 border-gray-300 rounded-xl font-nunito text-sm focus:outline-none focus:border-teal-600"
              />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm font-nunito">
                <thead>
                  <tr className="text-left text-gray-500 border-b">
                    <th className="py-2 pr-3 font-semibold">Alumno</th>
                    <th className="py-2 px-2 font-semibold">Grado</th>
                    <th className="py-2 px-2 font-semibold text-right">Partidas</th>
                    <th className="py-2 px-2 font-semibold text-right">Aciertos</th>
                    <th className="py-2 px-2 font-semibold text-right">Días activos</th>
                    <th className="py-2 px-2 font-semibold text-right">Esta semana</th>
                    <th className="py-2 px-2 font-semibold text-right">Última vez</th>
                    <th className="py-2 pl-2" />
                  </tr>
                </thead>
                <tbody>
                  {rows.map(({ student, summary, lastPlayed, thisWeek }) => {
                    const age = ageFrom(student.birth_date)
                    return (
                      <tr key={student.id} className="border-b border-gray-100 hover:bg-teal-50/50">
                        <td className="py-2 pr-3">
                          <p className="font-bold text-gray-900">{fullName(student)}</p>
                          <p className="text-xs text-gray-500">
                            {student.email}
                            {age != null && ` · ${age} años`}
                          </p>
                        </td>
                        <td className="py-2 px-2 whitespace-nowrap">
                          {[student.school_grade, student.school_division].filter(Boolean).join(' ') || '—'}
                        </td>
                        <td className="py-2 px-2 text-right tabular-nums">{summary.sessions}</td>
                        <td className="py-2 px-2 text-right tabular-nums">{summary.accuracy == null ? '—' : `${summary.accuracy}%`}</td>
                        <td className="py-2 px-2 text-right tabular-nums">{summary.activeDays}</td>
                        <td className="py-2 px-2 text-right tabular-nums">{thisWeek}</td>
                        <td className="py-2 px-2 text-right whitespace-nowrap">
                          {lastPlayed ? formatDate(lastPlayed) : <span className="text-amber-700">Nunca</span>}
                        </td>
                        <td className="py-2 pl-2 text-right">
                          <Link to={`/alumno/${student.id}`} className="text-teal-700 font-bold underline whitespace-nowrap">
                            Ver detalle
                          </Link>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </Page>
  )
}
