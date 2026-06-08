import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { authService } from '@/services/auth.service'
import { isSupabaseConfigured } from '@/lib/supabase-config'
import type { AuthUser } from '@/types'

interface AuthContextValue {
  user: AuthUser | null
  loading: boolean
  login: (email: string, password: string) => Promise<AuthUser>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(isSupabaseConfigured())

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      void authService.getSessionUser().then((sessionUser) => {
        setUser(sessionUser)
        setLoading(false)
      })
      return
    }

    let mounted = true

    void authService.getSessionUser().then((sessionUser) => {
      if (mounted) {
        setUser(sessionUser)
        setLoading(false)
      }
    })

    const unsubscribe = authService.onAuthStateChange((nextUser) => {
      if (mounted) setUser(nextUser)
    })

    return () => {
      mounted = false
      unsubscribe()
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      async login(email: string, password: string) {
        const authUser = await authService.login(email, password)
        setUser(authUser)
        return authUser
      },
      logout() {
        void authService.logout()
        setUser(null)
      },
    }),
    [loading, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
