import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { SessionForm } from '@/components/forms/SessionForm'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { PageHeader } from '@/components/shared/PageHeader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getToggleConfirmMessage } from '@/lib/session-status'
import { devicesService } from '@/services/devices.service'
import { sessionsService } from '@/services/sessions.service'
import type { Device, Session, SessionFormData, SessionStatus } from '@/types'

export function AdminSessionFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)
  const [devices, setDevices] = useState<Device[]>([])
  const [session, setSession] = useState<Session | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [pendingStatus, setPendingStatus] = useState<SessionStatus | null>(null)

  useEffect(() => {
    void devicesService.list().then(setDevices)
  }, [])

  useEffect(() => {
    if (!id) return
    void sessionsService.getById(id).then((result) => setSession(result ?? null))
  }, [id])

  async function handleSubmit(values: SessionFormData) {
    if (isEdit && id) {
      await sessionsService.update(id, values)
      navigate(`/admin/sessions/${id}`)
      return
    }
    const created = await sessionsService.create(values, 'user_admin')
    navigate(`/admin/sessions/${created.id}`)
  }

  function requestStatusChange(status: SessionStatus): Promise<void> {
    setPendingStatus(status)
    setConfirmOpen(true)
    return Promise.resolve()
  }

  async function confirmStatusChange() {
    if (!id || !pendingStatus) return
    await sessionsService.setSessionStatus(id, pendingStatus)
    setSession((await sessionsService.getById(id)) ?? null)
    setConfirmOpen(false)
    setPendingStatus(null)
  }

  const initialValues: SessionFormData | undefined = session
    ? {
        title: session.title,
        typeLabel: session.typeLabel,
        startAt: session.startAt,
        endAt: session.endAt,
        deviceId: session.deviceId,
      }
    : undefined

  const confirmCopy =
    session && pendingStatus
      ? getToggleConfirmMessage(session.status, session.title)
      : { title: '', message: '' }

  return (
    <div>
      <PageHeader
        title={isEdit ? 'Edit Session' : 'Create Session'}
        description="Sessions are Active or Inactive only. One active session per device."
      />
      <Card>
        <CardHeader>
          <CardTitle>Session Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          {(!isEdit || initialValues) && (
            <SessionForm
              initialValues={initialValues}
              devices={devices}
              onSubmit={handleSubmit}
              submitLabel={isEdit ? 'Update Session' : 'Create Session'}
              showAdminControls={isEdit}
              currentStatus={session?.status}
              onSetStatus={requestStatusChange}
            />
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={confirmOpen}
        title={confirmCopy.title}
        message={confirmCopy.message}
        confirmLabel={pendingStatus === 'active' ? 'Set Active' : 'Set Inactive'}
        onConfirm={() => void confirmStatusChange()}
        onCancel={() => {
          setConfirmOpen(false)
          setPendingStatus(null)
        }}
      />
    </div>
  )
}
