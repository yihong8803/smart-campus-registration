import { isSupabaseConfigured } from '@/lib/supabase-config'
import {
  getFullPortalUrlFromSlug,
  mapDevice,
  mapDeviceWithRelations,
} from '@/lib/supabase-mappers'
import { getSupabase } from '@/lib/supabase'
import { delay, generateId, generatePortalSlug } from '@/lib/utils'
import { getFullPortalUrl } from '@/lib/portal'
import { syncDeviceOrganizerAccess } from '@/services/mock/device-access'
import { mockDevices } from '@/services/mock/data'
import type { Device, DeviceFormData } from '@/types'

const DEVICE_SELECT = '*, device_organizers(organizer_id)'

async function syncDeviceOrganizersSupabase(deviceId: string, organizerIds: string[]) {
  const supabase = getSupabase()
  const { error: deleteError } = await supabase
    .from('device_organizers')
    .delete()
    .eq('device_id', deviceId)
  if (deleteError) throw new Error(deleteError.message)

  if (organizerIds.length === 0) return

  const { error: insertError } = await supabase.from('device_organizers').insert(
    organizerIds.map((organizer_id) => ({ device_id: deviceId, organizer_id })),
  )
  if (insertError) throw new Error(insertError.message)
}

export const devicesService = {
  async list(): Promise<Device[]> {
    if (!isSupabaseConfigured()) {
      await delay()
      return [...mockDevices]
    }

    const { data, error } = await getSupabase().from('devices').select(DEVICE_SELECT)
    if (error) throw new Error(error.message)
    return (data ?? []).map((row) => mapDeviceWithRelations(row))
  },

  async listForOrganizer(organizerId: string): Promise<Device[]> {
    if (!isSupabaseConfigured()) {
      await delay()
      return mockDevices.filter((device) => device.allowedOrganizerIds.includes(organizerId))
    }

    const { data: links, error: linkError } = await getSupabase()
      .from('device_organizers')
      .select('device_id')
      .eq('organizer_id', organizerId)

    if (linkError) throw new Error(linkError.message)
    const deviceIds = (links ?? []).map((l) => l.device_id)
    if (deviceIds.length === 0) return []

    const { data, error } = await getSupabase()
      .from('devices')
      .select(DEVICE_SELECT)
      .in('id', deviceIds)

    if (error) throw new Error(error.message)
    return (data ?? []).map((row) => mapDeviceWithRelations(row))
  },

  async getById(id: string): Promise<Device | undefined> {
    if (!isSupabaseConfigured()) {
      await delay()
      return mockDevices.find((device) => device.id === id)
    }

    const { data, error } = await getSupabase()
      .from('devices')
      .select(DEVICE_SELECT)
      .eq('id', id)
      .maybeSingle()

    if (error) throw new Error(error.message)
    return data ? mapDeviceWithRelations(data) : undefined
  },

  canOrganizerAccess(organizerId: string, deviceId: string): boolean {
    if (!isSupabaseConfigured()) {
      const device = mockDevices.find((d) => d.id === deviceId)
      return Boolean(device?.allowedOrganizerIds.includes(organizerId))
    }
    return false
  },

  async canOrganizerAccessAsync(organizerId: string, deviceId: string): Promise<boolean> {
    if (!isSupabaseConfigured()) {
      return this.canOrganizerAccess(organizerId, deviceId)
    }

    const { data, error } = await getSupabase()
      .from('device_organizers')
      .select('device_id')
      .eq('device_id', deviceId)
      .eq('organizer_id', organizerId)
      .maybeSingle()

    if (error) throw new Error(error.message)
    return Boolean(data)
  },

  async create(data: DeviceFormData): Promise<Device> {
    if (!isSupabaseConfigured()) {
      await delay()
      const portalSlug = generatePortalSlug()
      const device: Device = {
        id: generateId('dev'),
        name: data.name,
        location: data.location,
        venue: data.venue,
        isActive: data.isActive,
        portalSlug,
        portalUrl: `/devices/${portalSlug}`,
        lastSeenAt: new Date().toISOString(),
        isOnline: true,
        allowedOrganizerIds: data.allowedOrganizerIds,
      }
      mockDevices.push(device)
      syncDeviceOrganizerAccess(device.id, data.allowedOrganizerIds)
      return device
    }

    const portalSlug = generatePortalSlug()
    const { data: row, error } = await getSupabase()
      .from('devices')
      .insert({
        name: data.name,
        location: data.location,
        venue: data.venue,
        is_active: data.isActive,
        portal_slug: portalSlug,
        last_seen_at: new Date().toISOString(),
      })
      .select('*')
      .single()

    if (error) throw new Error(error.message)
    await syncDeviceOrganizersSupabase(row.id, data.allowedOrganizerIds)
    return mapDevice(row, data.allowedOrganizerIds)
  },

  async update(id: string, data: DeviceFormData): Promise<Device> {
    if (!isSupabaseConfigured()) {
      await delay()
      const index = mockDevices.findIndex((device) => device.id === id)
      if (index === -1) throw new Error('Device not found')
      const updated: Device = {
        ...mockDevices[index],
        name: data.name,
        location: data.location,
        venue: data.venue,
        isActive: data.isActive,
        allowedOrganizerIds: data.allowedOrganizerIds,
      }
      mockDevices[index] = updated
      syncDeviceOrganizerAccess(id, data.allowedOrganizerIds)
      return updated
    }

    const { data: row, error } = await getSupabase()
      .from('devices')
      .update({
        name: data.name,
        location: data.location,
        venue: data.venue,
        is_active: data.isActive,
      })
      .eq('id', id)
      .select('*')
      .single()

    if (error) throw new Error(error.message)
    await syncDeviceOrganizersSupabase(id, data.allowedOrganizerIds)
    return mapDevice(row, data.allowedOrganizerIds)
  },

  async deactivate(id: string): Promise<Device> {
    const device = await this.getById(id)
    if (!device) throw new Error('Device not found')
    return this.update(id, {
      name: device.name,
      location: device.location,
      venue: device.venue,
      isActive: false,
      allowedOrganizerIds: device.allowedOrganizerIds,
    })
  },

  getFullPortalUrl(device: Device): string {
    return isSupabaseConfigured()
      ? getFullPortalUrlFromSlug(device.portalSlug)
      : getFullPortalUrl(device.portalSlug)
  },
}
