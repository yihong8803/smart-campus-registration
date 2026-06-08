import { getPortalBaseUrl } from '@/lib/portal'
import type {
  DeviceRow,
  DeviceWithOrganizers,
  ProfileRow,
  ScanRecordRow,
  SessionRow,
} from '@/types/database'
import type { Device, OrganizerAccount, ScanRecord, Session } from '@/types'

const ONLINE_THRESHOLD_MS = 5 * 60 * 1000

export function mapDevice(
  row: DeviceRow,
  organizerIds: string[] = [],
): Device {
  const lastSeen = row.last_seen_at ? new Date(row.last_seen_at).getTime() : 0
  const isOnline = lastSeen > 0 && Date.now() - lastSeen < ONLINE_THRESHOLD_MS

  return {
    id: row.id,
    name: row.name,
    location: row.location,
    venue: row.venue,
    isActive: row.is_active,
    portalSlug: row.portal_slug,
    portalUrl: `/devices/${row.portal_slug}`,
    lastSeenAt: row.last_seen_at ?? new Date(0).toISOString(),
    isOnline,
    allowedOrganizerIds: organizerIds,
  }
}

export function mapDeviceWithRelations(row: DeviceWithOrganizers): Device {
  const organizerIds = row.device_organizers?.map((r) => r.organizer_id) ?? []
  return mapDevice(row, organizerIds)
}

export function mapSession(row: SessionRow): Session {
  return {
    id: row.id,
    title: row.title,
    typeLabel: row.type_label,
    startAt: row.start_at,
    endAt: row.end_at,
    deviceId: row.device_id,
    createdBy: row.created_by,
    status: row.status,
  }
}

export function mapScanRecord(row: ScanRecordRow): ScanRecord {
  return {
    id: row.id,
    sessionId: row.session_id,
    deviceId: row.device_id,
    studentEmail: row.student_email,
    studentName: row.student_name,
    studentId: row.student_id,
    scannedAt: row.scanned_at,
  }
}

export function mapProfileToOrganizer(
  row: ProfileRow,
  allowedDeviceIds: string[],
): OrganizerAccount {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    password: '',
    isActive: row.is_active,
    allowedDeviceIds,
  }
}

export function sessionToInsert(
  data: {
    title: string
    typeLabel: string
    startAt: string
    endAt: string
    deviceId: string
  },
  createdBy: string,
) {
  return {
    title: data.title,
    type_label: data.typeLabel,
    start_at: data.startAt,
    end_at: data.endAt,
    device_id: data.deviceId,
    created_by: createdBy,
    status: 'inactive' as const,
  }
}

export function sessionToUpdate(data: {
  title: string
  typeLabel: string
  startAt: string
  endAt: string
  deviceId: string
}) {
  return {
    title: data.title,
    type_label: data.typeLabel,
    start_at: data.startAt,
    end_at: data.endAt,
    device_id: data.deviceId,
  }
}

export function getFullPortalUrlFromSlug(portalSlug: string): string {
  return `${getPortalBaseUrl()}/devices/${portalSlug}`
}
