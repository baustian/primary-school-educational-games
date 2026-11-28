import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { supabase } from '../lib/supabase'
import { formatDate } from '../lib/progressStats'
import { fullName, ROLE_LABELS } from '../data/profileOptions'
import { Alert, Page } from '../components/AccountUI'
import { StatTile } from '../components/progress/ProgressReport'

const matches = (profile, q) =>
  !q ||
  [fullName(profile), profile.display_name, profile.email, profile.school_name, profile.school_grade, profile.city]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
    .includes(q)

function SearchBox({ value, onChange, placeholder = 'Buscar por nombre, correo, escuela…' }) {
  return (
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full sm:w-80 px-3 py-2 border-2 border-gray-300 rounded-xl font-nunito text-sm focus:outline-none focus:border-teal-600"
    />
  )
}

function UsersTab({ profiles, assignments, me, onRoleChange, busyId }) {
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const q = query.trim().toLowerCase()
  const teacherCount = useMemo(() => {
    const m = new Map()
    for (const a of assignments) m.set(a.student_id, (m.get(a.student_id) || 0) + 1)
    return m
  }, [assignments])

  const rows = profiles.filter((p) => (!roleFilter || p.role === roleFilter) && matches(p, q))

  return (
    <section className="bg-white rounded-2xl border-2 border-gray-200 p-4 sm:p-5">
      <div className="flex flex-wrap gap-3 mb-4">
        <SearchBox value={query} onChange={setQuery} />
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="px-3 py-2 border-2 border-gray-300 rounded-xl font-nunito text-sm"
          aria-label="Filtrar por rol"
        >
          <option value="">Todos los roles</option>
          {Object.entries(ROLE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm font-nunito">
          <thead>
            <tr className="text-left text-gray-500 border-b">
              <th className="py-2 pr-3 font-semibold">Usuario</th>
              <th className="py-2 px-2 font-semibold">Rol</th>
              <th className="py-2 px-2 font-semibold">Escuela / grado</th>
              <th className="py-2 px-2 font-semibold">Lugar</th>
              <th className="py-2 px-2 font-semibold">Alta</th>
              <th className="py-2 pl-2" />
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className="border-b border-gray-100 align-top">
                <td className="py-2 pr-3">
                  <p className="font-bold text-gray-900">{fullName(p)}</p>
                  <p className="text-xs text-gray-500">{p.email}</p>
                </td>
                <td className="py-2 px-2">
                  <select
                    value={p.role}
                    disabled={busyId === p.id}
                    onChange={(e) => onRoleChange(p, e.target.value)}
                    className="px-2 py-1 border-2 border-gray-300 rounded-lg text-sm"
                    aria-label={`Rol de ${fullName(p)}`}
                  >
                    {Object.entries(ROLE_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                  {p.id === me && <span className="block text-xs text-gray-400 mt-0.5">(vos)</span>}
                </td>
                <td className="py-2 px-2">
                  {[p.school_name, [p.school_grade, p.school_division].filter(Boolean).join(' ')].filter(Boolean).join(' · ') || '—'}
                  {p.role === 'student' && (
                    <span className={`block text-xs ${teacherCount.get(p.id) ? 'text-gray-500' : 'text-amber-700'}`}>
                      {teacherCount.get(p.id) ? `${teacherCount.get(p.id)} docente(s)` : 'Sin docente'}
                    </span>
                  )}
                </td>
                <td className="py-2 px-2">{[p.city, p.state, p.country].filter(Boolean).join(', ') || '—'}</td>
                <td className="py-2 px-2 whitespace-nowrap">{formatDate(p.created_at, { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                <td className="py-2 pl-2 text-right">
                  {p.role === 'student' && (
                    <Link to={`/alumno/${p.id}`} className="text-teal-700 font-bold underline whitespace-nowrap">
                      Ver progreso
                    </Link>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="text-center text-gray-500 font-nunito py-6">No hay usuarios que coincidan.</p>}
      </div>
    </section>
  )
}

function AssignmentsTab({ profiles, assignments, onToggle, onAssignMany, busy }) {
  const teachers = profiles.filter((p) => p.role === 'teacher' || p.role === 'admin')
  const students = profiles.filter((p) => p.role === 'student')
  const [teacherId, setTeacherId] = useState(() => teachers.find((t) => t.role === 'teacher')?.id || teachers[0]?.id || '')
  const [query, setQuery] = useState('')
  const [onlyAssigned, setOnlyAssigned] = useState(false)
  const q = query.trim().toLowerCase()

  const assigned = useMemo(
    () => new Set(assignments.filter((a) => a.teacher_id === teacherId).map((a) => a.student_id)),
    [assignments, teacherId],
  )

  if (!teachers.length) {
    return (
      <Alert tone="info">
        Todavía no hay docentes. En la pestaña “Usuarios”, cambiá el rol de una cuenta a “Docente” y volvé acá.
      </Alert>
    )
  }

  const visible = students.filter((s) => matches(s, q) && (!onlyAssigned || assigned.has(s.id)))
  const unassignedVisible = visible.filter((s) => !assigned.has(s.id))

  return (
    <section className="bg-white rounded-2xl border-2 border-gray-200 p-4 sm:p-5 space-y-4">
      <label className="block font-nunito">
        <span className="block text-sm font-bold text-gray-700 mb-1">Docente</span>
        <select
          value={teacherId}
          onChange={(e) => setTeacherId(e.target.value)}
          className="w-full sm:w-96 px-3 py-2 border-2 border-gray-300 rounded-xl text-sm"
        >
          {teachers.map((t) => (
            <option key={t.id} value={t.id}>
              {fullName(t)} — {t.email}
              {t.school_name ? ` (${t.school_name})` : ''}
            </option>
          ))}
        </select>
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <SearchBox value={query} onChange={setQuery} placeholder="Filtrar alumnos (nombre, escuela, grado…)" />
        <label className="flex items-center gap-2 text-sm font-nunito text-gray-700">
          <input type="checkbox" checked={onlyAssigned} onChange={(e) => setOnlyAssigned(e.target.checked)} />
          Solo asignados
        </label>
        <button
          type="button"
          disabled={busy || !unassignedVisible.length}
          onClick={() => onAssignMany(teacherId, unassignedVisible.map((s) => s.id))}
          className="px-3 py-2 rounded-xl bg-teal-600 text-white text-sm font-bold font-nunito disabled:opacity-50"
        >
          Asignar los {unassignedVisible.length} filtrados
        </button>
      </div>

      <p className="text-sm text-gray-600 font-nunito">
        {assigned.size} alumno(s) asignados a este docente. Marcá o desmarcá para cambiarlo.
      </p>

      <ul className="divide-y divide-gray-100 max-h-[32rem] overflow-y-auto border rounded-xl">
        {visible.map((s) => (
          <li key={s.id}>
            <label className="flex items-center gap-3 px-3 py-2 hover:bg-teal-50 cursor-pointer font-nunito text-sm">
              <input
                type="checkbox"
                className="w-4 h-4"
                checked={assigned.has(s.id)}
                disabled={busy}
                onChange={(e) => onToggle(teacherId, s.id, e.target.checked)}
              />
              <span className="flex-1">
                <strong className="text-gray-900">{fullName(s)}</strong>
                <span className="text-gray-500"> · {s.email}</span>
              </span>
              <span className="text-gray-500 text-xs text-right">
                {[s.school_name, [s.school_grade, s.school_division].filter(Boolean).join(' ')].filter(Boolean).join(' · ')}
              </span>
            </label>
          </li>
        ))}
        {!visible.length && <li className="px-3 py-6 text-center text-gray-500 font-nunito text-sm">No hay alumnos que coincidan.</li>}
      </ul>
    </section>
  )
}

export default function AdminPage() {
  const { user, refreshProfile } = useAuth()
  const [tab, setTab] = useState('users')
  const [data, setData] = useState({ loading: true, profiles: [], assignments: [] })
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    const [profiles, assignments] = await Promise.all([
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      supabase.from('teacher_students').select('teacher_id, student_id'),
    ])
    if (profiles.error || assignments.error) throw profiles.error || assignments.error
    setData({ loading: false, profiles: profiles.data, assignments: assignments.data })
  }, [])

  useEffect(() => {
    load().catch(() => {
      setError('No se pudieron cargar los usuarios.')
      setData((d) => ({ ...d, loading: false }))
    })
  }, [load])

  const changeRole = async (profile, role) => {
    if (profile.id === user.id && role !== 'admin' && !window.confirm('Vas a quitarte el rol de administrador. ¿Seguro?')) return
    const hasStudents = data.assignments.some((a) => a.teacher_id === profile.id)
    const isStudentAssigned = data.assignments.some((a) => a.student_id === profile.id)
    if ((hasStudents && role === 'student') || (isStudentAssigned && role !== 'student')) {
      if (!window.confirm('Este cambio borra sus asignaciones docente ↔ alumno actuales. ¿Continuar?')) return
    }
    setBusyId(profile.id)
    setError('')
    try {
      // Assignments that would become invalid with the new role.
      if (role === 'student') await supabase.from('teacher_students').delete().eq('teacher_id', profile.id)
      if (role !== 'student') await supabase.from('teacher_students').delete().eq('student_id', profile.id)
      const { error: err } = await supabase.from('profiles').update({ role }).eq('id', profile.id)
      if (err) throw err
      if (profile.id === user.id) await refreshProfile()
      await load()
    } catch {
      setError('No se pudo cambiar el rol.')
    } finally {
      setBusyId(null)
    }
  }

  const toggleAssignment = async (teacherId, studentId, on) => {
    setBusy(true)
    setError('')
    try {
      const { error: err } = on
        ? await supabase.from('teacher_students').insert({ teacher_id: teacherId, student_id: studentId, assigned_by: user.id })
        : await supabase.from('teacher_students').delete().eq('teacher_id', teacherId).eq('student_id', studentId)
      if (err) throw err
      await load()
    } catch {
      setError('No se pudo actualizar la asignación.')
    } finally {
      setBusy(false)
    }
  }

  const assignMany = async (teacherId, studentIds) => {
    if (!studentIds.length) return
    setBusy(true)
    setError('')
    try {
      const rows = studentIds.map((id) => ({ teacher_id: teacherId, student_id: id, assigned_by: user.id }))
      const { error: err } = await supabase.from('teacher_students').insert(rows)
      if (err) throw err
      await load()
    } catch {
      setError('No se pudieron asignar los alumnos.')
    } finally {
      setBusy(false)
    }
  }

  const counts = {
    student: data.profiles.filter((p) => p.role === 'student').length,
    teacher: data.profiles.filter((p) => p.role === 'teacher').length,
    unassigned: data.profiles.filter((p) => p.role === 'student' && !data.assignments.some((a) => a.student_id === p.id)).length,
  }

  return (
    <Page wide title="🛠️ Administración" subtitle="Usuarios, roles y asignación de alumnos a docentes.">
      {data.loading ? (
        <p className="text-gray-500 font-nunito py-8 text-center">Cargando…</p>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <StatTile label="Usuarios" value={data.profiles.length} />
            <StatTile label="Alumnos" value={counts.student} />
            <StatTile label="Docentes" value={counts.teacher} />
            <StatTile label="Alumnos sin docente" value={counts.unassigned} />
          </div>

          {error && <Alert>{error}</Alert>}

          <div className="flex gap-2" role="tablist">
            {[
              ['users', '👥 Usuarios'],
              ['assignments', '🔗 Asignaciones'],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={`px-4 py-2 rounded-xl font-bold font-nunito text-sm border-2 ${
                  tab === id ? 'bg-teal-600 border-teal-600 text-white' : 'bg-white border-gray-300 text-gray-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === 'users' ? (
            <UsersTab profiles={data.profiles} assignments={data.assignments} me={user.id} onRoleChange={changeRole} busyId={busyId} />
          ) : (
            <AssignmentsTab
              profiles={data.profiles}
              assignments={data.assignments}
              onToggle={toggleAssignment}
              onAssignMany={assignMany}
              busy={busy}
            />
          )}
        </div>
      )}
    </Page>
  )
}
