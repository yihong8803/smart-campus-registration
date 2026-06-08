import { useEffect, useMemo, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { SessionForm } from '@/components/forms/SessionForm'
import { PageHeader } from '@/components/shared/PageHeader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuth } from '@/contexts/AuthContext'
import { useOrganizerMobileHeader } from '@/contexts/OrganizerShellContext'
import { devicesService } from '@/services/devices.service'
import { sessionsService } from '@/services/sessions.service'
import type { Device, Session, SessionFormData } from '@/types'

export function OrganizerSessionFormPage() {
  const { deviceId = '', sessionId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const isEdit = Boolean(sessionId)
  const [device, setDevice] = useState<Device | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [denied, setDenied] = useState(false)

  const mobileHeader = useMemo(() => {
    if (!device) return null
    return {
      title: device.name,
      backTo: `/organizer/devices/${deviceId}/sessions`,
      backLabel: 'Back to Sessions',
    }
  }, [device, deviceId])

  useOrganizerMobileHeader(mobileHeader)

  useEffect(() => {
    if (!user) return
    void (async () => {
      const d = await devicesService.getById(deviceId)
      if (!d || !(await devicesService.canOrganizerAccessAsync(user.id, deviceId))) {
        setDenied(true)
        return
      }
      setDevice(d)
    })()
  }, [deviceId, user])

  useEffect(() => {
    if (!sessionId) return
    void sessionsService.getById(sessionId).then((result) => {
      if (result) setSession(result)
    })
  }, [sessionId])

  if (!user) return <Navigate to="/login" replace />
  if (denied) return <Navigate to="/organizer/devices" replace />

  async function handleSubmit(values: SessionFormData) {
    if (!user) return
    if (isEdit && sessionId) {
      await sessionsService.update(sessionId, { ...values, deviceId })
      navigate(`/organizer/devices/${deviceId}/sessions`)
      return
    }
    const created = await sessionsService.create({ ...values, deviceId }, user.id)
    navigate(`/organizer/devices/${deviceId}/sessions/${created.id}`)
  }

  const initialValues: SessionFormData | undefined = session
    ? {
        title: session.title,
        typeLabel: session.typeLabel,
        startAt: session.startAt,
        endAt: session.endAt,
        deviceId: session.deviceId,
      }
    : { title: '', typeLabel: '', startAt: '', endAt: '', deviceId }

  return (
    <div>
      <div className="mb-4 lg:hidden">
        <h2 className="page-title text-lg font-bold">
          {isEdit ? 'Edit Session' : 'Create Session'}
        </h2>
      </div>
      <div className="hidden lg:block">
        <PageHeader
          title={isEdit ? 'Edit Session' : 'Create Session'}
          description={device ? `Session for ${device.name}` : 'Configure session details'}
        />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Session Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          {device && (!isEdit || session) && (
            <SessionForm
              initialValues={initialValues}
              devices={[device]}
              deviceIdLocked={deviceId}
              onSubmit={handleSubmit}
              submitLabel={isEdit ? 'Update Session' : 'Create Session'}
            />
          )}
        </CardContent>
      </Card>
    </div>
  )
}
