/** True when Supabase URL and anon key are set and mock mode is off. */
export function isSupabaseConfigured(): boolean {
  if (import.meta.env.VITE_USE_MOCK === 'true') return false
  const url = import.meta.env.VITE_SUPABASE_URL
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY
  return Boolean(url && key && url !== 'https://YOUR_PROJECT_REF.supabase.co')
}

export function getSupabaseEnv(): { url: string; anonKey: string } {
  const url = import.meta.env.VITE_SUPABASE_URL
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY
  if (!url || !anonKey) {
    throw new Error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY')
  }
  return { url, anonKey }
}
