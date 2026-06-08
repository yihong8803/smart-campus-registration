import { format, startOfDay } from 'date-fns'
import { isSupabaseConfigured } from '@/lib/supabase-config'
import { mapScanRecord } from '@/lib/supabase-mappers'
import { getSupabase } from '@/lib/supabase'
import { delay } from '@/lib/utils'
import { mockDevices, mockOrganizers, mockScanRecords, mockSessions } from '@/services/mock/data'
import type {
  DashboardStats,
  ScanRecord,
  ScanTrendPoint,
  SessionStatusCount,
} from '@/types'

function applyClientFilters(
  records: ScanRecord[],
  filters?: {
    sessionId?: string
    deviceId?: string
    studentId?: string
    search?: string
    from?: string
    to?: string
    sessionIds?: string[]
  },
): ScanRecord[] {
  return records
    .filter((record) => {
      if (filters?.sessionId && record.sessionId !== filters.sessionId) return false
      if (filters?.deviceId && record.deviceId !== filters.deviceId) return false
      if (filters?.studentId && !record.studentId.includes(filters.studentId)) return false
      if (filters?.search) {
        const q = filters.search.trim().toLowerCase()
        if (
          !record.studentId.toLowerCase().includes(q) &&
          !record.studentName.toLowerCase().includes(q) &&
          !record.studentEmail.toLowerCase().includes(q)
        ) {
          return false
        }
      }
      if (filters?.sessionIds && !filters.sessionIds.includes(record.sessionId)) return false
      if (filters?.from && new Date(record.scannedAt) < new Date(filters.from)) return false
      if (filters?.to && new Date(record.scannedAt) > new Date(filters.to)) return false
      return true
    })
    .sort((a, b) => new Date(b.scannedAt).getTime() - new Date(a.scannedAt).getTime())
}

export const scansService = {
  async list(filters?: {
    sessionId?: string
    deviceId?: string
    studentId?: string
    search?: string
    from?: string
    to?: string
    sessionIds?: string[]
  }): Promise<ScanRecord[]> {
    if (!isSupabaseConfigured()) {
      await delay()
      return applyClientFilters([...mockScanRecords], filters)
    }

    let query = getSupabase().from('scan_records').select('*')

    if (filters?.sessionId) query = query.eq('session_id', filters.sessionId)
    if (filters?.deviceId) query = query.eq('device_id', filters.deviceId)
    if (filters?.sessionIds?.length) query = query.in('session_id', filters.sessionIds)
    if (filters?.from) query = query.gte('scanned_at', filters.from)
    if (filters?.to) query = query.lte('scanned_at', filters.to)

    if (filters?.search) {
      const q = `%${filters.search.trim()}%`
      query = query.or(
        `student_id.ilike.${q},student_name.ilike.${q},student_email.ilike.${q}`,
      )
    } else if (filters?.studentId) {
      query = query.ilike('student_id', `%${filters.studentId}%`)
    }

    query = query.order('scanned_at', { ascending: false })

    const { data, error } = await query
    if (error) throw new Error(error.message)

    return applyClientFilters((data ?? []).map(mapScanRecord), filters)
  },

  async getRecent(limit = 10, sessionIds?: string[]): Promise<ScanRecord[]> {
    const records = await this.list({ sessionIds })
    return records.slice(0, limit)
  },

  async getDashboardStats(sessionIds?: string[]): Promise<DashboardStats> {
    if (!isSupabaseConfigured()) {
      await delay()
      const todayStart = startOfDay(new Date())
      const records = sessionIds
        ? mockScanRecords.filter((record) => sessionIds.includes(record.sessionId))
        : mockScanRecords
      const sessions = sessionIds
        ? mockSessions.filter((session) => sessionIds.includes(session.id))
        : mockSessions
      const activeSessions = sessions.filter((session) => session.status === 'active').length
      const totalScansToday = records.filter(
        (record) => new Date(record.scannedAt) >= todayStart,
      ).length
      const onlineDevices = mockDevices.filter((device) => device.isOnline).length
      const totalOrganizers = mockOrganizers.filter((organizer) => organizer.isActive).length
      return {
        activeSessions,
        totalScansToday,
        onlineDevices: sessionIds ? mockDevices.filter((device) => device.isOnline).length : onlineDevices,
        totalOrganizers: sessionIds ? 1 : totalOrganizers,
      }
    }

    const todayStart = startOfDay(new Date()).toISOString()

    let sessionsQuery = getSupabase().from('sessions').select('id, status', { count: 'exact' })
    if (sessionIds?.length) sessionsQuery = sessionsQuery.in('id', sessionIds)
    const { data: sessions, error: sessionsError } = await sessionsQuery
    if (sessionsError) throw new Error(sessionsError.message)

    let scansQuery = getSupabase()
      .from('scan_records')
      .select('id', { count: 'exact', head: true })
      .gte('scanned_at', todayStart)
    if (sessionIds?.length) scansQuery = scansQuery.in('session_id', sessionIds)
    const { count: scansToday, error: scansError } = await scansQuery
    if (scansError) throw new Error(scansError.message)

    const { data: devices, error: devicesError } = await getSupabase()
      .from('devices')
      .select('id, last_seen_at')
    if (devicesError) throw new Error(devicesError.message)

    const onlineThreshold = Date.now() - 5 * 60 * 1000
    const onlineDevices = (devices ?? []).filter((d) => {
      if (!d.last_seen_at) return false
      return new Date(d.last_seen_at).getTime() > onlineThreshold
    }).length

    let organizersCount = 1
    if (!sessionIds?.length) {
      const { count, error: orgError } = await getSupabase()
        .from('profiles')
        .select('id', { count: 'exact', head: true })
        .eq('role', 'organizer')
        .eq('is_active', true)
      if (orgError) throw new Error(orgError.message)
      organizersCount = count ?? 0
    }

    const activeSessions = (sessions ?? []).filter((s) => s.status === 'active').length

    return {
      activeSessions,
      totalScansToday: scansToday ?? 0,
      onlineDevices,
      totalOrganizers: organizersCount,
    }
  },

  async getScanTrend(sessionIds?: string[]): Promise<ScanTrendPoint[]> {
    if (!isSupabaseConfigured()) {
      await delay()
      const records = sessionIds
        ? mockScanRecords.filter((record) => sessionIds.includes(record.sessionId))
        : mockScanRecords
      const buckets = new Map<string, number>()
      for (let hour = 8; hour <= 18; hour += 1) {
        buckets.set(`${hour.toString().padStart(2, '0')}:00`, 0)
      }
      records.forEach((record) => {
        const hourLabel = format(new Date(record.scannedAt), 'HH:00')
        if (buckets.has(hourLabel)) {
          buckets.set(hourLabel, (buckets.get(hourLabel) ?? 0) + 1)
        }
      })
      return Array.from(buckets.entries()).map(([hour, scans]) => ({ hour, scans }))
    }

    let query = getSupabase().from('scan_records').select('scanned_at')
    if (sessionIds?.length) query = query.in('session_id', sessionIds)
    const { data, error } = await query
    if (error) throw new Error(error.message)

    const buckets = new Map<string, number>()
    for (let hour = 8; hour <= 18; hour += 1) {
      buckets.set(`${hour.toString().padStart(2, '0')}:00`, 0)
    }
    ;(data ?? []).forEach((row) => {
      const hourLabel = format(new Date(row.scanned_at), 'HH:00')
      if (buckets.has(hourLabel)) {
        buckets.set(hourLabel, (buckets.get(hourLabel) ?? 0) + 1)
      }
    })
    return Array.from(buckets.entries()).map(([hour, scans]) => ({ hour, scans }))
  },

  async getSessionStatusCounts(sessionIds?: string[]): Promise<SessionStatusCount[]> {
    if (!isSupabaseConfigured()) {
      await delay()
      const sessions = sessionIds
        ? mockSessions.filter((session) => sessionIds.includes(session.id))
        : mockSessions
      const counts = new Map<string, number>()
      sessions.forEach((session) => {
        counts.set(session.status, (counts.get(session.status) ?? 0) + 1)
      })
      return Array.from(counts.entries()).map(([status, count]) => ({
        status: status as SessionStatusCount['status'],
        count,
      }))
    }

    let query = getSupabase().from('sessions').select('status')
    if (sessionIds?.length) query = query.in('id', sessionIds)
    const { data, error } = await query
    if (error) throw new Error(error.message)

    const counts = new Map<string, number>()
    ;(data ?? []).forEach((row) => {
      counts.set(row.status, (counts.get(row.status) ?? 0) + 1)
    })
    return Array.from(counts.entries()).map(([status, count]) => ({
      status: status as SessionStatusCount['status'],
      count,
    }))
  },
}
