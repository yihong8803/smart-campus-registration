import { isSupabaseConfigured } from '@/lib/supabase-config'
import { mapSession, sessionToInsert, sessionToUpdate } from '@/lib/supabase-mappers'
import { getSupabase } from '@/lib/supabase'
import { delay, generateId } from '@/lib/utils'
import { mockSessions } from '@/services/mock/data'
import { devicesService } from '@/services/devices.service'
import type { Session, SessionFormData, SessionStatus } from '@/types'

function deactivateOtherSessionsOnDevice(deviceId: string, exceptSessionId?: string): void {
  mockSessions.forEach((session, index) => {
    if (session.deviceId !== deviceId) return
    if (session.id === exceptSessionId) return
    if (session.status === 'active') {
      mockSessions[index] = { ...session, status: 'inactive' }
    }
  })
}

export const sessionsService = {
  async list(): Promise<Session[]> {
    if (!isSupabaseConfigured()) {
      await delay()
      return [...mockSessions]
    }

    const { data, error } = await getSupabase().from('sessions').select('*')
    if (error) throw new Error(error.message)
    return (data ?? []).map(mapSession)
  },

  async listByDevice(deviceId: string): Promise<Session[]> {
    if (!isSupabaseConfigured()) {
      await delay()
      return mockSessions.filter((s) => s.deviceId === deviceId)
    }

    const { data, error } = await getSupabase()
      .from('sessions')
      .select('*')
      .eq('device_id', deviceId)
      .order('start_at', { ascending: false })

    if (error) throw new Error(error.message)
    return (data ?? []).map(mapSession)
  },

  async getById(id: string): Promise<Session | undefined> {
    if (!isSupabaseConfigured()) {
      await delay()
      return mockSessions.find((item) => item.id === id)
    }

    const { data, error } = await getSupabase().from('sessions').select('*').eq('id', id).maybeSingle()
    if (error) throw new Error(error.message)
    return data ? mapSession(data) : undefined
  },

  async getActiveForDevice(deviceId: string): Promise<Session | undefined> {
    if (!isSupabaseConfigured()) {
      await delay()
      return mockSessions.find((s) => s.deviceId === deviceId && s.status === 'active')
    }

    const { data, error } = await getSupabase()
      .from('sessions')
      .select('*')
      .eq('device_id', deviceId)
      .eq('status', 'active')
      .maybeSingle()

    if (error) throw new Error(error.message)
    return data ? mapSession(data) : undefined
  },

  async create(data: SessionFormData, createdBy: string): Promise<Session> {
    if (!isSupabaseConfigured()) {
      await delay()
      const session: Session = {
        id: generateId('sess'),
        ...data,
        createdBy,
        status: 'inactive',
      }
      mockSessions.push(session)
      return session
    }

    const { data: row, error } = await getSupabase()
      .from('sessions')
      .insert(sessionToInsert(data, createdBy))
      .select('*')
      .single()

    if (error) throw new Error(error.message)
    return mapSession(row)
  },

  async update(id: string, data: SessionFormData): Promise<Session> {
    if (!isSupabaseConfigured()) {
      await delay()
      const index = mockSessions.findIndex((session) => session.id === id)
      if (index === -1) throw new Error('Session not found')
      const updated: Session = { ...mockSessions[index], ...data }
      mockSessions[index] = updated
      return updated
    }

    const { data: row, error } = await getSupabase()
      .from('sessions')
      .update(sessionToUpdate(data))
      .eq('id', id)
      .select('*')
      .single()

    if (error) throw new Error(error.message)
    return mapSession(row)
  },

  async setSessionStatus(id: string, status: SessionStatus): Promise<Session> {
    if (!isSupabaseConfigured()) {
      await delay()
      const index = mockSessions.findIndex((session) => session.id === id)
      if (index === -1) throw new Error('Session not found')
      const session = mockSessions[index]
      if (status === 'active') {
        deactivateOtherSessionsOnDevice(session.deviceId, id)
      }
      const updated: Session = { ...session, status }
      mockSessions[index] = updated
      return updated
    }

    const { data, error } = await getSupabase().rpc('set_session_status', {
      p_session_id: id,
      p_status: status,
    })

    if (error) throw new Error(error.message)
    return mapSession(data)
  },

  async toggleSessionStatus(id: string): Promise<Session> {
    const session = await this.getById(id)
    if (!session) throw new Error('Session not found')
    const next: SessionStatus = session.status === 'active' ? 'inactive' : 'active'
    return this.setSessionStatus(id, next)
  },

  async canOrganizerAccessDevice(organizerId: string, deviceId: string): Promise<boolean> {
    return devicesService.canOrganizerAccessAsync(organizerId, deviceId)
  },

  async canOrganizerAccessSession(organizerId: string, sessionId: string): Promise<boolean> {
    const session = await this.getById(sessionId)
    if (!session) return false
    return devicesService.canOrganizerAccessAsync(organizerId, session.deviceId)
  },
}
