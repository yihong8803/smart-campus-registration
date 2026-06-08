import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { OrganizerForm } from '@/components/forms/OrganizerForm'
import { PageHeader } from '@/components/shared/PageHeader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { devicesService } from '@/services/devices.service'
import { organizersService } from '@/services/organizers.service'
import type { Device, OrganizerFormData } from '@/types'

export function OrganizerFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)
  const [initialValues, setInitialValues] = useState<OrganizerFormData | undefined>()
  const [devices, setDevices] = useState<Device[]>([])

  useEffect(() => {
    void devicesService.list().then(setDevices)
  }, [])

  useEffect(() => {
    if (!id) return
    void organizersService.getById(id).then((organizer) => {
      if (!organizer) return
      setInitialValues({
        name: organizer.name,
        email: organizer.email,
        password: organizer.password,
        isActive: organizer.isActive,
        allowedDeviceIds: organizer.allowedDeviceIds,
      })
    })
  }, [id])

  async function handleSubmit(values: OrganizerFormData) {
    if (isEdit && id) {
      await organizersService.update(id, values)
    } else {
      await organizersService.create(values)
    }
    navigate('/admin/organizers')
  }

  return (
    <div>
      <PageHeader
        title={isEdit ? 'Edit Organizer' : 'Create Organizer'}
        description="Manage organizer accounts and which devices they can access."
      />
      <Card>
        <CardHeader>
          <CardTitle>Organizer Account</CardTitle>
        </CardHeader>
        <CardContent>
          {(!isEdit || initialValues) && (
            <OrganizerForm
              initialValues={initialValues}
              devices={devices}
              onSubmit={handleSubmit}
              submitLabel={isEdit ? 'Update Organizer' : 'Create Organizer'}
            />
          )}
        </CardContent>
      </Card>
    </div>
  )
}
