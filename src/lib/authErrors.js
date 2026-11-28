// Supabase errors arrive in English; show the common ones in Spanish.
export function authErrorMessage(error) {
  const msg = error?.message || ''
  if (/invalid login credentials/i.test(msg)) return 'El correo o la contraseña no son correctos.'
  if (/email not confirmed/i.test(msg)) return 'Todavía no confirmaste tu correo. Revisá tu casilla de mail.'
  if (/already registered|already been registered/i.test(msg)) return 'Ya existe una cuenta con ese correo. Probá ingresar.'
  if (/password should be at least/i.test(msg)) return 'La contraseña tiene que tener al menos 6 caracteres.'
  if (/rate limit|too many/i.test(msg)) return 'Demasiados intentos. Esperá unos minutos y probá de nuevo.'
  if (/network|fetch/i.test(msg)) return 'No hay conexión. Revisá internet y probá de nuevo.'
  return msg || 'Algo salió mal. Probá de nuevo.'
}
