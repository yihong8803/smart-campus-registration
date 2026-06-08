import { parseStudentEmail } from '@/lib/email-parser'
import type { Device, OrganizerAccount, ScanRecord, Session, User } from '@/types'

const now = new Date()
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())

function hoursFromNow(offset: number): string {
  return new Date(now.getTime() + offset * 60 * 60 * 1000).toISOString()
}

function hoursAgo(offset: number): string {
  return new Date(now.getTime() - offset * 60 * 60 * 1000).toISOString()
}

export const mockUsers: User[] = [
  {
    id: 'user_admin',
    email: 'admin@utp.edu.my',
    password: 'admin123',
    name: 'System Admin',
    role: 'admin',
  },
  {
    id: 'org_1',
    email: 'organizer@utp.edu.my',
    password: 'org123',
    name: 'Ahmad Organizer',
    role: 'organizer',
  },
]

export let mockDevices: Device[] = [
  {
    id: 'dev_1',
    name: 'Block 11 Entrance Scanner',
    location: 'Ground Floor',
    venue: 'Block 11',
    isActive: true,
    portalSlug: 'abc123',
    portalUrl: '/devices/abc123',
    lastSeenAt: hoursAgo(0.1),
    isOnline: true,
    allowedOrganizerIds: ['org_1', 'org_2'],
  },
  {
    id: 'dev_2',
    name: 'Auditorium 1 Scanner',
    location: 'Main Entrance',
    venue: 'Auditorium 1',
    isActive: true,
    portalSlug: 'xyz789',
    portalUrl: '/devices/xyz789',
    lastSeenAt: hoursAgo(2),
    isOnline: false,
    allowedOrganizerIds: ['org_1'],
  },
]

export let mockOrganizers: OrganizerAccount[] = [
  {
    id: 'org_1',
    name: 'Ahmad Organizer',
    email: 'organizer@utp.edu.my',
    password: 'org123',
    isActive: true,
    allowedDeviceIds: ['dev_1', 'dev_2'],
  },
  {
    id: 'org_2',
    name: 'Siti Rahman',
    email: 'siti@utp.edu.my',
    password: 'org123',
    isActive: true,
    allowedDeviceIds: ['dev_1'],
  },
  {
    id: 'org_3',
    name: 'Lee Wei Ming',
    email: 'leewm@utp.edu.my',
    password: 'org123',
    isActive: false,
    allowedDeviceIds: [],
  },
]

export let mockSessions: Session[] = [
  {
    id: 'sess_1',
    title: 'CS Lecture - Week 8',
    typeLabel: 'Attendance',
    startAt: hoursAgo(1),
    endAt: hoursFromNow(1),
    deviceId: 'dev_1',
    createdBy: 'org_1',
    status: 'active',
  },
  {
    id: 'sess_2',
    title: 'Tech Fest 2026 Check-in',
    typeLabel: 'Event',
    startAt: hoursAgo(2),
    endAt: hoursFromNow(4),
    deviceId: 'dev_2',
    createdBy: 'user_admin',
    status: 'active',
  },
  {
    id: 'sess_3',
    title: 'Block 11 Lab Access',
    typeLabel: 'Venue',
    startAt: hoursFromNow(2),
    endAt: hoursFromNow(6),
    deviceId: 'dev_1',
    createdBy: 'user_admin',
    status: 'inactive',
  },
  {
    id: 'sess_4',
    title: 'Engineering Seminar',
    typeLabel: 'Attendance',
    startAt: hoursAgo(24),
    endAt: hoursAgo(22),
    deviceId: 'dev_2',
    createdBy: 'org_1',
    status: 'inactive',
  },
  {
    id: 'sess_5',
    title: 'Career Fair Registration',
    typeLabel: 'Event',
    startAt: hoursFromNow(24),
    endAt: hoursFromNow(30),
    deviceId: 'dev_1',
    createdBy: 'user_admin',
    status: 'inactive',
  },
]

const studentEmails = [
  'chong_22007406@utp.edu.my',
  'siti_22007407@utp.edu.my',
  'ahmad_22007408@utp.edu.my',
  'lee_22007409@utp.edu.my',
  'nur_22007410@utp.edu.my',
  'raj_22007411@utp.edu.my',
  'farah_22007412@utp.edu.my',
  'daniel_22007413@utp.edu.my',
  'mei_22007414@utp.edu.my',
  'hassan_22007415@utp.edu.my',
]

function buildScanRecords(): ScanRecord[] {
  const records: ScanRecord[] = []
  let counter = 1

  for (const session of mockSessions) {
    const device = mockDevices.find((item) => item.id === session.deviceId)
    if (!device) continue

    const scanCount = session.id === 'sess_1' ? 12 : session.id === 'sess_2' ? 8 : 4

    for (let index = 0; index < scanCount; index += 1) {
      const email = studentEmails[index % studentEmails.length]
      const parsed = parseStudentEmail(email)
      const scannedAt = new Date(today.getTime() + (index + 1) * 7 * 60 * 1000).toISOString()

      records.push({
        id: `scan_${counter}`,
        sessionId: session.id,
        deviceId: device.id,
        studentEmail: parsed.studentEmail,
        studentName: parsed.studentName,
        studentId: parsed.studentId,
        scannedAt,
      })
      counter += 1
    }
  }

  return records
}

export let mockScanRecords: ScanRecord[] = buildScanRecords()

export { getPortalBaseUrl, getFullPortalUrl } from '@/lib/portal'
