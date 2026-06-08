import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import type { Device, SessionFormData, SessionStatus } from '@/types'
import { getSessionScheduleFieldError, validateSessionDateRange } from '@/lib/session-validation'
import { useState } from 'react'

interface SessionFormProps {
  initialValues?: SessionFormData
  devices: Device[]
  onSubmit: (values: SessionFormData) => Promise<void>
  submitLabel?: string
  deviceIdLocked?: string
  showAdminControls?: boolean
  currentStatus?: SessionStatus
  onSetStatus?: (status: SessionStatus) => Promise<void>
}

const defaultValues: SessionFormData = {
  title: '',
  typeLabel: '',
  startAt: '',
  endAt: '',
  deviceId: '',
}

export function SessionForm({
  initialValues = defaultValues,
  devices,
  onSubmit,
  submitLabel = 'Save Session',
  deviceIdLocked,
  showAdminControls = false,
  currentStatus,
  onSetStatus,
}: SessionFormProps) {
  const [values, setValues] = useState<SessionFormData>({
    ...initialValues,
    deviceId: deviceIdLocked ?? initialValues.deviceId,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const lockedDeviceInfo = devices.find((d) => d.id === (deviceIdLocked ?? values.deviceId))

  const scheduleError = getSessionScheduleFieldError(values.startAt, values.endAt)

  function updateStartAt(value: string) {
    const startAt = new Date(value).toISOString()
    setValues((prev) => ({ ...prev, startAt }))
    setError(null)
  }

  function updateEndAt(value: string) {
    const endAt = new Date(value).toISOString()
    setValues((prev) => ({ ...prev, endAt }))
    setError(null)
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError(null)

    const dateError = validateSessionDateRange(values.startAt, values.endAt)
    if (dateError) {
      setError(dateError)
      setLoading(false)
      return
    }

    try {
      await onSubmit({ ...values, deviceId: deviceIdLocked ?? values.deviceId })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save session')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {deviceIdLocked && lockedDeviceInfo ? (
        <div className="rounded-lg border border-border bg-[var(--utp-surface)] p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Device</p>
          <p className="mt-1 font-medium text-[var(--utp-slate)]">{lockedDeviceInfo.name}</p>
          <p className="text-sm text-muted-foreground">{lockedDeviceInfo.venue}</p>
        </div>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="title">Session Title</Label>
        <Input
          id="title"
          value={values.title}
          onChange={(event) => setValues((prev) => ({ ...prev, title: event.target.value }))}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="typeLabel">Type Label</Label>
        <Input
          id="typeLabel"
          placeholder="Event, Attendance, Venue..."
          value={values.typeLabel}
          onChange={(event) => setValues((prev) => ({ ...prev, typeLabel: event.target.value }))}
          required
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="startAt">Start</Label>
          <Input
            id="startAt"
            type="datetime-local"
            value={values.startAt ? values.startAt.slice(0, 16) : ''}
            onChange={(event) => updateStartAt(event.target.value)}
            aria-invalid={Boolean(scheduleError)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="endAt">End</Label>
          <Input
            id="endAt"
            type="datetime-local"
            value={values.endAt ? values.endAt.slice(0, 16) : ''}
            onChange={(event) => updateEndAt(event.target.value)}
            aria-invalid={Boolean(scheduleError)}
            required
          />
          {scheduleError ? (
            <p className="text-sm text-destructive">{scheduleError}</p>
          ) : null}
        </div>
      </div>

      {!deviceIdLocked ? (
        <div className="space-y-2">
          <Label htmlFor="deviceId">Linked Device</Label>
          <Select
            id="deviceId"
            value={values.deviceId}
            onChange={(event) => setValues((prev) => ({ ...prev, deviceId: event.target.value }))}
            required
          >
            <option value="">Select a device</option>
            {devices.map((device) => (
              <option key={device.id} value={device.id}>
                {device.name} · {device.venue}
              </option>
            ))}
          </Select>
        </div>
      ) : null}

      {showAdminControls && currentStatus && onSetStatus ? (
        <div className="space-y-3 rounded-lg border border-border p-4">
          <p className="text-sm font-medium">Session status</p>
          <p className="text-sm text-muted-foreground">
            Current: <span className="capitalize font-medium text-foreground">{currentStatus}</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {currentStatus === 'inactive' ? (
              <Button type="button" variant="tertiary" onClick={() => onSetStatus('active')}>
                Set Active
              </Button>
            ) : (
              <Button type="button" variant="outline" onClick={() => onSetStatus('inactive')}>
                Set Inactive
              </Button>
            )}
          </div>
        </div>
      ) : null}

      {error && !scheduleError ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button
        type="submit"
        className="min-h-11 w-full sm:w-auto"
        disabled={loading || Boolean(scheduleError)}
      >
        {loading ? 'Saving...' : submitLabel}
      </Button>
    </form>
  )
}
