import { createClient } from '@supabase/supabase-js'

// The Vercel ↔ Supabase integration creates NEXT_PUBLIC_* variables; VITE_* works
// for local `.env.local` files. Both prefixes are exposed in vite.config.js.
const env = import.meta.env
const url = env.VITE_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL
const key =
  env.VITE_SUPABASE_ANON_KEY ||
  env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

// Without configuration the portal keeps working in guest mode only.
export const supabase = url && key
  ? createClient(url, key, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' },
    })
  : null

export const isCloudEnabled = Boolean(supabase)
