import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { supabase } from '../lib/supabase'
import { ageFrom, fullName } from '../data/profileOptions'
import { Page } from '../components/AccountUI'
import ProgressReport from '../components/progress/ProgressReport'

/** A teacher's (or admin's) view of one student's progress. RLS decides what is visible. */
export default function StudentReportPage() {
  const { studentId } = useParams()
  const { isAdmin } = useAuth()
  const [student, setStudent] = useState(undefined)

  useEffect(() => {
    let cancelled = false
    supabase
      .from('profiles')
      .select('*')
      .eq('id', studentId)
      .maybeSingle()
      .then(({ data }) => !cancelled && setStudent(data ?? null))
    return () => {
      cancelled = true
    }
  }, [studentId])

  const back = (
    <Link to={isAdmin ? '/admin' : '/docente'} className="text-teal-700 underline font-nunito text-sm">
      ⬅️ Volver {isAdmin ? 'a administración' : 'al panel docente'}
    </Link>
  )

  if (student === undefined) return <p className="text-center text-gray-500 font-nunito py-16">Cargando…</p>
  if (student === null) {
    return (
      <Page title="Alumno no encontrado">
        <p className="font-nunito text-gray-700 mb-4">No existe o no está asignado a vos.</p>
        {back}
      </Page>
    )
  }

  const age = ageFrom(student.birth_date)
  const details = [
    [student.school_grade, student.school_division].filter(Boolean).join(' '),
    student.school_name,
    age != null ? `${age} años` : null,
    [student.city, student.state].filter(Boolean).join(', '),
  ].filter(Boolean)

  return (
    <Page wide>
      <div className="mb-4">{back}</div>
      <div className="flex items-center gap-4 mb-6">
        {student.avatar_url ? (
          <img src={student.avatar_url} alt="" className="w-14 h-14 rounded-full border-4 border-teal-600" referrerPolicy="no-referrer" />
        ) : (
          <div className="w-14 h-14 rounded-full bg-teal-100 flex items-center justify-center text-2xl">🧑‍🎓</div>
        )}
        <div className="font-nunito">
          <h1 className="text-3xl font-extrabold text-gray-900">{fullName(student)}</h1>
          <p className="text-gray-600 text-sm">{details.join(' · ') || student.email}</p>
          {student.guardian_name && (
            <p className="text-gray-500 text-xs">
              Adulto responsable: {student.guardian_name}
              {student.guardian_relationship && ` (${student.guardian_relationship.toLowerCase()})`} · {student.email}
            </p>
          )}
        </div>
      </div>
      <ProgressReport userId={student.id} />
    </Page>
  )
}
