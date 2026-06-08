import { mockDevices, mockOrganizers } from '@/services/mock/data'

/** Keep device.allowlist and organizer.allowedDeviceIds in sync */
export function syncDeviceOrganizerAccess(deviceId: string, organizerIds: string[]): void {
  mockDevices.forEach((device, deviceIndex) => {
    if (device.id !== deviceId) return
    mockDevices[deviceIndex] = { ...device, allowedOrganizerIds: [...organizerIds] }
  })

  mockOrganizers.forEach((organizer, orgIndex) => {
    const shouldHave = organizerIds.includes(organizer.id)
    const has = organizer.allowedDeviceIds.includes(deviceId)

    if (shouldHave && !has) {
      mockOrganizers[orgIndex] = {
        ...organizer,
        allowedDeviceIds: [...organizer.allowedDeviceIds, deviceId],
      }
    }
    if (!shouldHave && has) {
      mockOrganizers[orgIndex] = {
        ...organizer,
        allowedDeviceIds: organizer.allowedDeviceIds.filter((id) => id !== deviceId),
      }
    }
  })
}

export function syncOrganizerDeviceAccess(organizerId: string, deviceIds: string[]): void {
  mockOrganizers.forEach((organizer, orgIndex) => {
    if (organizer.id !== organizerId) return
    mockOrganizers[orgIndex] = { ...organizer, allowedDeviceIds: [...deviceIds] }
  })

  mockDevices.forEach((device, deviceIndex) => {
    const shouldHave = deviceIds.includes(device.id)
    const has = device.allowedOrganizerIds.includes(organizerId)

    if (shouldHave && !has) {
      mockDevices[deviceIndex] = {
        ...device,
        allowedOrganizerIds: [...device.allowedOrganizerIds, organizerId],
      }
    }
    if (!shouldHave && has) {
      mockDevices[deviceIndex] = {
        ...device,
        allowedOrganizerIds: device.allowedOrganizerIds.filter((id) => id !== organizerId),
      }
    }
  })
}
