import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import type { DeviceFormData, OrganizerAccount } from '@/types'
import { useState } from 'react'

interface DeviceFormProps {
  initialValues?: DeviceFormData
  organizers: OrganizerAccount[]
  onSubmit: (values: DeviceFormData) => Promise<void>
  submitLabel?: string
}

const defaultValues: DeviceFormData = {
  name: '',
  location: '',
  venue: '',
  isActive: true,
  allowedOrganizerIds: [],
}

export function DeviceForm({
  initialValues = defaultValues,
  organizers,
  onSubmit,
  submitLabel = 'Save Device',
}: DeviceFormProps) {
  const [values, setValues] = useState<DeviceFormData>(initialValues)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError(null)
    try {
      await onSubmit(values)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save device')
    } finally {
      setLoading(false)
    }
  }

  function toggleOrganizer(organizerId: string) {
    setValues((prev) => ({
      ...prev,
      allowedOrganizerIds: prev.allowedOrganizerIds.includes(organizerId)
        ? prev.allowedOrganizerIds.filter((id) => id !== organizerId)
        : [...prev.allowedOrganizerIds, organizerId],
    }))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Device Name</Label>
        <Input
          id="name"
          value={values.name}
          onChange={(event) => setValues((prev) => ({ ...prev, name: event.target.value }))}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="location">Location</Label>
        <Input
          id="location"
          value={values.location}
          onChange={(event) => setValues((prev) => ({ ...prev, location: event.target.value }))}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="venue">Venue</Label>
        <Input
          id="venue"
          value={values.venue}
          onChange={(event) => setValues((prev) => ({ ...prev, venue: event.target.value }))}
          required
        />
      </div>
      <div className="flex items-center justify-between rounded-lg border border-border p-4">
        <div>
          <Label htmlFor="isActive">Active Device</Label>
          <p className="text-sm text-muted-foreground">Inactive devices reject scans.</p>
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
        <Label>Organizer Allowlist</Label>
        <p className="text-sm text-muted-foreground">
          Only selected organizers can view and manage sessions on this device.
        </p>
        <div className="grid gap-2 md:grid-cols-2">
          {organizers
            .filter((o) => o.isActive)
            .map((organizer) => (
              <label
                key={organizer.id}
                className="flex cursor-pointer items-center gap-2 rounded-lg border border-border p-3 hover:bg-[var(--utp-blue-light)]/40"
              >
                <input
                  type="checkbox"
                  checked={values.allowedOrganizerIds.includes(organizer.id)}
                  onChange={() => toggleOrganizer(organizer.id)}
                />
                <span className="text-sm">
                  {organizer.name}
                  <span className="block text-xs text-muted-foreground">{organizer.email}</span>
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
