import { isSupabaseConfigured } from '@/lib/supabase-config'
import { getSupabase } from '@/lib/supabase'
import { delay } from '@/lib/utils'
import { mockOrganizers, mockUsers } from '@/services/mock/data'
import type { AuthUser } from '@/types'
import type { ProfileRow as DbProfileRow } from '@/types/database'

const MOCK_USER_KEY = 'utp_mock_auth_user'

function storeMockUser(user: AuthUser): void {
  localStorage.setItem(MOCK_USER_KEY, JSON.stringify(user))
}

function getMockUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(MOCK_USER_KEY)
    return raw ? (JSON.parse(raw) as AuthUser) : null
  } catch {
    return null
  }
}

function clearMockUser(): void {
  localStorage.removeItem(MOCK_USER_KEY)
}

async function fetchProfile(userId: string): Promise<DbProfileRow | null> {
  const { data, error } = await getSupabase()
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()

  if (error) throw new Error(error.message)
  return data
}

function profileToAuthUser(profile: DbProfileRow): AuthUser {
  if (!profile.is_active) {
    throw new Error('Account is deactivated')
  }
  return {
    id: profile.id,
    email: profile.email,
    name: profile.name,
    role: profile.role,
  }
}

export const authService = {
  async login(email: string, password: string): Promise<AuthUser> {
    if (!isSupabaseConfigured()) {
      await delay()
      const adminMatch = mockUsers.find(
        (user) => user.email === email && user.password === password && user.role === 'admin',
      )
      if (adminMatch) {
        const authUser: AuthUser = {
          id: adminMatch.id,
          email: adminMatch.email,
          name: adminMatch.name,
          role: adminMatch.role,
        }
        storeMockUser(authUser)
        return authUser
      }
      const organizerMatch = mockOrganizers.find(
        (organizer) =>
          organizer.email === email && organizer.password === password && organizer.isActive,
      )
      if (organizerMatch) {
        const authUser: AuthUser = {
          id: organizerMatch.id,
          email: organizerMatch.email,
          name: organizerMatch.name,
          role: 'organizer',
        }
        storeMockUser(authUser)
        return authUser
      }
      throw new Error('Invalid email or password')
    }

    const { data: authData, error: authError } = await getSupabase().auth.signInWithPassword({
      email,
      password,
    })
    if (authError) throw new Error(authError.message)
    if (!authData.user) throw new Error('Login failed')

    const profile = await fetchProfile(authData.user.id)
    if (!profile) throw new Error('Profile not found')
    return profileToAuthUser(profile)
  },

  async logout(): Promise<void> {
    if (!isSupabaseConfigured()) {
      clearMockUser()
      return
    }
    const { error } = await getSupabase().auth.signOut()
    if (error) throw new Error(error.message)
  },

  async getSessionUser(): Promise<AuthUser | null> {
    if (!isSupabaseConfigured()) return getMockUser()

    const { data: sessionData } = await getSupabase().auth.getSession()
    const userId = sessionData.session?.user?.id
    if (!userId) return null

    try {
      const profile = await fetchProfile(userId)
      if (!profile || !profile.is_active) return null
      return profileToAuthUser(profile)
    } catch {
      return null
    }
  },

  onAuthStateChange(callback: (user: AuthUser | null) => void): () => void {
    if (!isSupabaseConfigured()) {
      return () => undefined
    }

    const supabase = getSupabase()
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!session?.user) {
        callback(null)
        return
      }
      try {
        const profile = await fetchProfile(session.user.id)
        if (!profile || !profile.is_active) {
          callback(null)
          return
        }
        callback(profileToAuthUser(profile))
      } catch {
        callback(null)
      }
    })

    return () => subscription.unsubscribe()
  },
}
