import { useCallback, useEffect, useState } from 'react'

export function usePolling<T>(fetcher: () => Promise<T>, intervalMs = 8000, enabled = true) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      setError(null)
      const result = await fetcher()
      setData(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }, [fetcher])

  useEffect(() => {
    if (!enabled) return undefined
    void refresh()
    const interval = setInterval(() => {
      void refresh()
    }, intervalMs)
    return () => clearInterval(interval)
  }, [enabled, intervalMs, refresh])

  return { data, loading, error, refresh }
}
