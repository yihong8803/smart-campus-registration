import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import type { Device, OrganizerFormData } from '@/types'
import { useState } from 'react'

interface OrganizerFormProps {
  initialValues?: OrganizerFormData
  devices: Device[]
  onSubmit: (values: OrganizerFormData) => Promise<void>
  submitLabel?: string
}

const defaultValues: OrganizerFormData = {
  name: '',
  email: '',
  password: '',
  isActive: true,
  allowedDeviceIds: [],
}

export function OrganizerForm({
  initialValues = defaultValues,
  devices,
  onSubmit,
  submitLabel = 'Save Organizer',
}: OrganizerFormProps) {
  const [values, setValues] = useState<OrganizerFormData>(initialValues)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError(null)
    try {
      await onSubmit(values)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save organizer')
    } finally {
      setLoading(false)
    }
  }

  function toggleDevice(deviceId: string) {
    setValues((prev) => ({
      ...prev,
      allowedDeviceIds: prev.allowedDeviceIds.includes(deviceId)
        ? prev.allowedDeviceIds.filter((id) => id !== deviceId)
        : [...prev.allowedDeviceIds, deviceId],
    }))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Full Name</Label>
        <Input
          id="name"
          value={values.name}
          onChange={(event) => setValues((prev) => ({ ...prev, name: event.target.value }))}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          value={values.email}
          onChange={(event) => setValues((prev) => ({ ...prev, email: event.target.value }))}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          value={values.password}
          onChange={(event) => setValues((prev) => ({ ...prev, password: event.target.value }))}
          required
        />
      </div>
      <div className="flex items-center justify-between rounded-lg border border-border p-4">
        <div>
          <Label htmlFor="isActive">Active Account</Label>
          <p className="text-sm text-muted-foreground">Inactive organizers cannot log in.</p>
        </div>
        <Switch
          id="isActive"
          checked={values.isActive}
          onChange={(event) =>
            setValues((prev) => ({ ...prev, isActive: event.target.checked }))
          }
        />
      </div>
      <div className="space-y-2">
        <Label>Allowed Devices</Label>
        <p className="text-sm text-muted-foreground">
          Organizers can only access sessions on devices in this allowlist.
        </p>
        <div className="grid gap-2 md:grid-cols-2">
          {devices
            .filter((d) => d.isActive)
            .map((device) => (
              <label
                key={device.id}
                className="flex cursor-pointer items-center gap-2 rounded-lg border border-border p-3 hover:bg-[var(--utp-blue-light)]/40"
              >
                <input
                  type="checkbox"
                  checked={values.allowedDeviceIds.includes(device.id)}
                  onChange={() => toggleDevice(device.id)}
                />
                <span className="text-sm">
                  {device.name}
                  <span className="block text-xs text-muted-foreground">{device.venue}</span>
                </span>
              </label>
            ))}
        </div>
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button type="submit" disabled={loading}>
        {loading ? 'Saving...' : submitLabel}
      </Button>
    </form>
  )
}
