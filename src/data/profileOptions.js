export const ROLE_LABELS = {
  student: 'Alumno/a',
  teacher: 'Docente',
  admin: 'Administrador/a',
}

export const GRADES = [
  'Sala de 4',
  'Sala de 5',
  '1° grado',
  '2° grado',
  '3° grado',
  '4° grado',
  '5° grado',
  '6° grado',
  '7° grado',
  'Secundaria',
  'Otro',
]

export const SHIFTS = ['mañana', 'tarde', 'jornada completa', 'vespertino']

export const GUARDIAN_RELATIONSHIPS = ['Madre', 'Padre', 'Tutor/a', 'Abuelo/a', 'Otro']

export const COUNTRIES = [
  'Argentina',
  'Bolivia',
  'Brasil',
  'Chile',
  'Colombia',
  'Ecuador',
  'España',
  'Estados Unidos',
  'México',
  'Paraguay',
  'Perú',
  'Uruguay',
  'Venezuela',
  'Otro',
]

export const ARGENTINE_PROVINCES = [
  'Buenos Aires',
  'Ciudad Autónoma de Buenos Aires',
  'Catamarca',
  'Chaco',
  'Chubut',
  'Córdoba',
  'Corrientes',
  'Entre Ríos',
  'Formosa',
  'Jujuy',
  'La Pampa',
  'La Rioja',
  'Mendoza',
  'Misiones',
  'Neuquén',
  'Río Negro',
  'Salta',
  'San Juan',
  'San Luis',
  'Santa Cruz',
  'Santa Fe',
  'Santiago del Estero',
  'Tierra del Fuego',
  'Tucumán',
]

/** Age in whole years from an ISO date (yyyy-mm-dd), or null. */
export function ageFrom(birthDate) {
  if (!birthDate) return null
  const [y, m, d] = birthDate.split('-').map(Number)
  const today = new Date()
  let age = today.getFullYear() - y
  if (today.getMonth() + 1 < m || (today.getMonth() + 1 === m && today.getDate() < d)) age -= 1
  return age >= 0 && age < 120 ? age : null
}

export const fullName = (p) =>
  [p?.first_name, p?.last_name].filter(Boolean).join(' ') || p?.display_name || p?.email || 'Sin nombre'
