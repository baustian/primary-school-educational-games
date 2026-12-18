// Vercel Cron: keeps the free Supabase project awake.
// Supabase pauses free projects that get too few database queries in 7 days,
// so every run does two small, read-only queries against the database:
//   1. the public.keepalive() function (see supabase/migrations)
//   2. a one-row read of the profiles table (works even if step 1 is missing;
//      Row Level Security returns no rows to an anonymous visitor, but the
//      query still runs in Postgres, which is what Supabase counts)
// vercel.json schedules this path three times a day.
export default async function handler(req, res) {
  const secret = process.env.CRON_SECRET
  if (secret && req.headers.authorization !== `Bearer ${secret}`) {
    return res.status(401).json({ ok: false })
  }

  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL
  const key =
    process.env.SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY
  if (!url || !key) {
    console.error('keepalive: Supabase variables are missing in Vercel')
    return res.status(500).json({ ok: false, error: 'Supabase is not configured' })
  }

  const headers = { apikey: key, Authorization: `Bearer ${key}` }

  const ping = async (name, path, init = {}) => {
    try {
      const response = await fetch(`${url}${path}`, { ...init, headers: { ...headers, ...init.headers } })
      const body = await response.text()
      return { name, ok: response.ok, status: response.status, body: body.slice(0, 200) }
    } catch (error) {
      return { name, ok: false, status: 0, body: String(error) }
    }
  }

  const results = await Promise.all([
    ping('rpc', '/rest/v1/rpc/keepalive', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
    }),
    ping('table', '/rest/v1/profiles?select=id&limit=1'),
  ])

  // Shows up in Vercel → Observability → Schedules → Cron Jobs → View Logs.
  console.log('keepalive', JSON.stringify(results))

  const ok = results.some((r) => r.ok)
  return res.status(ok ? 200 : 502).json({ ok, at: new Date().toISOString(), results })
}
