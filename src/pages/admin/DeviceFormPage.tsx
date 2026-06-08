import { useNavigate, useParams } from 'react-router-dom'
import { DeviceForm } from '@/components/forms/DeviceForm'
import { DevicePortalQr } from '@/components/shared/DevicePortalQr'
import { PageHeader } from '@/components/shared/PageHeader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { devicesService } from '@/services/devices.service'
import { organizersService } from '@/services/organizers.service'
import type { DeviceFormData, OrganizerAccount } from '@/types'
import { useEffect, useState } from 'react'

export function DeviceFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)
  const [initialValues, setInitialValues] = useState<DeviceFormData | undefined>()
  const [organizers, setOrganizers] = useState<OrganizerAccount[]>([])
  const [portalUrl, setPortalUrl] = useState<string | null>(null)

  useEffect(() => {
    void organizersService.list().then(setOrganizers)
  }, [])

  useEffect(() => {
    if (!id) return
    void devicesService.getById(id).then((device) => {
      if (!device) return
      setInitialValues({
        name: device.name,
        location: device.location,
        venue: device.venue,
        isActive: device.isActive,
        allowedOrganizerIds: device.allowedOrganizerIds,
      })
      setPortalUrl(devicesService.getFullPortalUrl(device))
    })
  }, [id])

  async function handleSubmit(values: DeviceFormData) {
    if (isEdit && id) {
      const device = await devicesService.update(id, values)
      setPortalUrl(devicesService.getFullPortalUrl(device))
      navigate(`/admin/devices/${device.id}`)
      return
    }

    const device = await devicesService.create(values)
    navigate(`/admin/devices/${device.id}`)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={isEdit ? 'Edit Device' : 'Register Device'}
        description="Configure the scanner, portal QR link, and organizer allowlist for this device."
      />
      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Device Details</CardTitle>
          </CardHeader>
          <CardContent>
            {(!isEdit || initialValues) && (
              <DeviceForm
                initialValues={initialValues}
                organizers={organizers}
                onSubmit={handleSubmit}
                submitLabel={isEdit ? 'Update Device' : 'Create Device'}
              />
            )}
          </CardContent>
        </Card>
        {portalUrl ? <DevicePortalQr portalUrl={portalUrl} /> : null}
      </div>
    </div>
  )
}
