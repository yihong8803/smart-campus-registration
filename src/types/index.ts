export type UserRole = 'admin' | 'organizer'

export type SessionStatus = 'active' | 'inactive'

export interface User {
  id: string
  email: string
  password: string
  name: string
  role: UserRole
}

export interface AuthUser {
  id: string
  email: string
  name: string
  role: UserRole
}

export interface Device {
  id: string
  name: string
  location: string
  venue: string
  isActive: boolean
  portalSlug: string
  portalUrl: string
  lastSeenAt: string
  isOnline: boolean
  allowedOrganizerIds: string[]
}

export interface Session {
  id: string
  title: string
  typeLabel: string
  startAt: string
  endAt: string
  deviceId: string
  createdBy: string
  status: SessionStatus
}

export interface OrganizerAccount {
  id: string
  name: string
  email: string
  password: string
  isActive: boolean
  allowedDeviceIds: string[]
}

export interface ScanRecord {
  id: string
  sessionId: string
  deviceId: string
  studentEmail: string
  studentName: string
  studentId: string
  scannedAt: string
}

export interface SessionFormData {
  title: string
  typeLabel: string
  startAt: string
  endAt: string
  deviceId: string
}

export interface DeviceFormData {
  name: string
  location: string
  venue: string
  isActive: boolean
  allowedOrganizerIds: string[]
}

export interface OrganizerFormData {
  name: string
  email: string
  password: string
  isActive: boolean
  allowedDeviceIds: string[]
}

export interface DashboardStats {
  activeSessions: number
  totalScansToday: number
  onlineDevices: number
  totalOrganizers: number
}

export interface ScanTrendPoint {
  hour: string
  scans: number
}

export interface SessionStatusCount {
  status: SessionStatus
  count: number
}
