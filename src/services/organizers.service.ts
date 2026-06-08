import { isSupabaseConfigured } from '@/lib/supabase-config'
import { mapProfileToOrganizer } from '@/lib/supabase-mappers'
import { getSupabase } from '@/lib/supabase'
import { delay, generateId } from '@/lib/utils'
import { syncOrganizerDeviceAccess } from '@/services/mock/device-access'
import { mockOrganizers } from '@/services/mock/data'
import type { OrganizerAccount, OrganizerFormData } from '@/types'

async function fetchOrganizerDeviceIds(organizerId: string): Promise<string[]> {
  const { data, error } = await getSupabase()
    .from('device_organizers')
    .select('device_id')
    .eq('organizer_id', organizerId)

  if (error) throw new Error(error.message)
  return (data ?? []).map((row) => row.device_id)
}

async function syncOrganizerDevicesSupabase(organizerId: string, deviceIds: string[]) {
  const supabase = getSupabase()
  const { error: deleteError } = await supabase
    .from('device_organizers')
    .delete()
    .eq('organizer_id', organizerId)
  if (deleteError) throw new Error(deleteError.message)

  if (deviceIds.length === 0) return

  const { error: insertError } = await supabase.from('device_organizers').insert(
    deviceIds.map((device_id) => ({ device_id, organizer_id: organizerId })),
  )
  if (insertError) throw new Error(insertError.message)
}

export const organizersService = {
  async list(): Promise<OrganizerAccount[]> {
    if (!isSupabaseConfigured()) {
      await delay()
      return [...mockOrganizers]
    }

    const { data: profiles, error } = await getSupabase()
      .from('profiles')
      .select('*')
      .eq('role', 'organizer')
      .order('name')

    if (error) throw new Error(error.message)

    const organizers: OrganizerAccount[] = []
    for (const profile of profiles ?? []) {
      const deviceIds = await fetchOrganizerDeviceIds(profile.id)
      organizers.push(mapProfileToOrganizer(profile, deviceIds))
    }
    return organizers
  },

  async getById(id: string): Promise<OrganizerAccount | undefined> {
    if (!isSupabaseConfigured()) {
      await delay()
      return mockOrganizers.find((organizer) => organizer.id === id)
    }

    const { data: profile, error } = await getSupabase()
      .from('profiles')
      .select('*')
      .eq('id', id)
      .eq('role', 'organizer')
      .maybeSingle()

    if (error) throw new Error(error.message)
    if (!profile) return undefined

    const deviceIds = await fetchOrganizerDeviceIds(id)
    return mapProfileToOrganizer(profile, deviceIds)
  },

  async create(data: OrganizerFormData): Promise<OrganizerAccount> {
    if (!isSupabaseConfigured()) {
      await delay()
      const organizer: OrganizerAccount = {
        id: generateId('org'),
        ...data,
      }
      mockOrganizers.push(organizer)
      syncOrganizerDeviceAccess(organizer.id, data.allowedDeviceIds)
      return organizer
    }

    const { data: result, error } = await getSupabase().functions.invoke('create-organizer', {
      body: {
        name: data.name,
        email: data.email,
        password: data.password,
        isActive: data.isActive,
        allowedDeviceIds: data.allowedDeviceIds,
      },
    })

    if (error) throw new Error(error.message)
    const payload = result as { organizer?: OrganizerAccount; error?: string }
    if (payload.error) throw new Error(payload.error)
    if (!payload.organizer) throw new Error('Failed to create organizer')

    return payload.organizer
  },

  async update(id: string, data: OrganizerFormData): Promise<OrganizerAccount> {
    if (!isSupabaseConfigured()) {
      await delay()
      const index = mockOrganizers.findIndex((organizer) => organizer.id === id)
      if (index === -1) throw new Error('Organizer not found')
      const updated: OrganizerAccount = { ...mockOrganizers[index], ...data }
      mockOrganizers[index] = updated
      syncOrganizerDeviceAccess(id, data.allowedDeviceIds)
      return updated
    }

    const { data: profile, error } = await getSupabase()
      .from('profiles')
      .update({
        name: data.name,
        email: data.email,
        is_active: data.isActive,
      })
      .eq('id', id)
      .eq('role', 'organizer')
      .select('*')
      .single()

    if (error) throw new Error(error.message)

    await syncOrganizerDevicesSupabase(id, data.allowedDeviceIds)
    return mapProfileToOrganizer(profile, data.allowedDeviceIds)
  },

  async deactivate(id: string): Promise<OrganizerAccount> {
    const organizer = await this.getById(id)
    if (!organizer) throw new Error('Organizer not found')
    return this.update(id, {
      name: organizer.name,
      email: organizer.email,
      password: '',
      isActive: false,
      allowedDeviceIds: organizer.allowedDeviceIds,
    })
  },
}
