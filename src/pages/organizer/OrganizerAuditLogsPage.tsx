import { useEffect, useMemo, useState } from 'react'
import { PageHeader } from '@/components/shared/PageHeader'
import { AuditLogTable } from '@/components/shared/AuditLogTable'
import { ExportCsvButton } from '@/components/shared/ExportCsvButton'
import { ScanRecordSearchInput } from '@/components/shared/ScanRecordSearchInput'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select } from '@/components/ui/select'
import { useAuth } from '@/contexts/AuthContext'
import { devicesService } from '@/services/devices.service'
import { scansService } from '@/services/scans.service'
import { sessionsService } from '@/services/sessions.service'
import type { Device, ScanRecord, Session } from '@/types'

export function OrganizerAuditLogsPage() {
  const { user } = useAuth()
  const [records, setRecords] = useState<ScanRecord[]>([])
  const [sessions, setSessions] = useState<Session[]>([])
  const [devices, setDevices] = useState<Device[]>([])
  const [sessionId, setSessionId] = useState('')
  const [deviceId, setDeviceId] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  const accessibleDeviceIds = useMemo(() => devices.map((d) => d.id), [devices])

  async function loadRecords(currentSessions: Session[]) {
    setLoading(true)
    const sessionIds = currentSessions.map((s) => s.id)
    const result = await scansService.list({
      sessionId: sessionId || undefined,
      deviceId: deviceId || undefined,
      search: search || undefined,
      sessionIds,
    })
    setRecords(result)
    setLoading(false)
  }

  useEffect(() => {
    if (!user) return
    void devicesService.listForOrganizer(user.id).then(async (deviceList) => {
      setDevices(deviceList)
      const allSessions = (
        await Promise.all(deviceList.map((d) => sessionsService.listByDevice(d.id)))
      ).flat()
      setSessions(allSessions)
      await loadRecords(allSessions)
    })
  }, [user])

  const sessionNames = useMemo(
    () => Object.fromEntries(sessions.map((s) => [s.id, s.title])),
    [sessions],
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Logs"
        description="Scan records for sessions on your allowed devices."
        actions={
          <ExportCsvButton
            filename="organizer-audit-logs.csv"
            rows={records}
            columns={[
              { key: 'studentId', label: 'Student ID' },
              { key: 'studentName', label: 'Name' },
              { key: 'studentEmail', label: 'Email' },
              { key: 'sessionId', label: 'Session ID' },
              { key: 'scannedAt', label: 'Scanned At' },
            ]}
          />
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Select value={deviceId} onChange={(e) => setDeviceId(e.target.value)}>
            <option value="">All your devices</option>
            {devices.map((device) => (
              <option key={device.id} value={device.id}>
                {device.name}
              </option>
            ))}
          </Select>
          <Select value={sessionId} onChange={(e) => setSessionId(e.target.value)}>
            <option value="">All sessions</option>
            {sessions
              .filter((s) => !deviceId || s.deviceId === deviceId)
              .map((session) => (
                <option key={session.id} value={session.id}>
                  {session.title}
                </option>
              ))}
          </Select>
          <ScanRecordSearchInput value={search} onChange={setSearch} className="w-full max-w-none" />
          <Button type="button" className="min-h-11 w-full lg:w-auto" onClick={() => void loadRecords(sessions)}>
            Apply Filters
          </Button>
        </CardContent>
      </Card>

      {loading ? (
        <p className="text-muted-foreground">Loading audit logs...</p>
      ) : (
        <AuditLogTable
          records={records}
          sessionNames={sessionNames}
          showDevice={accessibleDeviceIds.length > 1}
        />
      )}
    </div>
  )
}
