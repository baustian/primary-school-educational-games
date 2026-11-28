import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './createAuthContext'
import { isCloudEnabled, supabase } from '../lib/supabase'

const origin = () => window.location.origin

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(isCloudEnabled)
  const [profile, setProfile] = useState(null)
  const [profileLoading, setProfileLoading] = useState(false)
  const [passwordRecovery, setPasswordRecovery] = useState(false)

  useEffect(() => {
    if (!supabase) return undefined
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })
    // Don't call other Supabase methods inside this callback (it can deadlock).
    const { data } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession)
      setLoading(false)
      if (event === 'PASSWORD_RECOVERY') setPasswordRecovery(true)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const userId = session?.user?.id ?? null

  const fetchProfile = useCallback(async (id) => {
    const { data, error } = await supabase.from('profiles').select('*').eq('id', id).maybeSingle()
    if (error) throw error
    return data
  }, [])

  useEffect(() => {
    if (!userId) return undefined
    let cancelled = false
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProfileLoading(true)
    fetchProfile(userId)
      .then((data) => !cancelled && setProfile(data))
      .catch(() => !cancelled && setProfile(null))
      .finally(() => !cancelled && setProfileLoading(false))
    return () => {
      cancelled = true
    }
  }, [userId, fetchProfile])

  const refreshProfile = useCallback(async () => {
    if (!userId) return null
    const data = await fetchProfile(userId)
    setProfile(data)
    return data
  }, [userId, fetchProfile])

  const signInWithGoogle = useCallback(async (redirectPath = '/') => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: origin() + redirectPath, queryParams: { prompt: 'select_account' } },
    })
    if (error) throw error
  }, [])

  const signInWithPassword = useCallback(async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  }, [])

  // Returns true when the account still needs e-mail confirmation.
  const signUp = useCallback(async ({ email, password, displayName }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { display_name: displayName }, emailRedirectTo: origin() + '/' },
    })
    if (error) throw error
    // Supabase hides "already registered" behind an empty identities list.
    if (data.user && data.user.identities?.length === 0) {
      throw new Error('User already registered')
    }
    return !data.session
  }, [])

  const sendPasswordReset = useCallback(async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: origin() + '/restablecer-clave',
    })
    if (error) throw error
  }, [])

  const updatePassword = useCallback(async (password) => {
    const { error } = await supabase.auth.updateUser({ password })
    if (error) throw error
    setPasswordRecovery(false)
  }, [])

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
    setProfile(null)
  }, [])

  const updateProfile = useCallback(
    async (fields) => {
      const { data, error } = await supabase.from('profiles').update(fields).eq('id', userId).select().single()
      if (error) throw error
      setProfile(data)
      return data
    },
    [userId],
  )

  const value = useMemo(() => {
    const user = session?.user ?? null
    const currentProfile = user && profile?.id === user.id ? profile : null
    const role = currentProfile?.role ?? (user ? 'student' : null)
    return {
      isCloudEnabled,
      loading: loading || (Boolean(user) && profileLoading && !currentProfile),
      user,
      profile: currentProfile,
      role,
      isTeacher: role === 'teacher' || role === 'admin',
      isAdmin: role === 'admin',
      displayName:
        currentProfile?.display_name ||
        currentProfile?.first_name ||
        user?.user_metadata?.full_name ||
        user?.email?.split('@')[0] ||
        '',
      passwordRecovery,
      signInWithGoogle,
      signInWithPassword,
      signUp,
      sendPasswordReset,
      updatePassword,
      signOut,
      updateProfile,
      refreshProfile,
    }
  }, [
    session,
    profile,
    loading,
    profileLoading,
    passwordRecovery,
    signInWithGoogle,
    signInWithPassword,
    signUp,
    sendPasswordReset,
    updatePassword,
    signOut,
    updateProfile,
    refreshProfile,
  ])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
