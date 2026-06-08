import { useEffect, useMemo, useState } from 'react'
import { PageHeader } from '@/components/shared/PageHeader'
import { AuditLogTable } from '@/components/shared/AuditLogTable'
import { ExportCsvButton } from '@/components/shared/ExportCsvButton'
import { ScanRecordSearchInput } from '@/components/shared/ScanRecordSearchInput'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select } from '@/components/ui/select'
import { devicesService } from '@/services/devices.service'
import { scansService } from '@/services/scans.service'
import { sessionsService } from '@/services/sessions.service'
import type { Device, ScanRecord, Session } from '@/types'

export function AdminAuditLogsPage() {
  const [records, setRecords] = useState<ScanRecord[]>([])
  const [sessions, setSessions] = useState<Session[]>([])
  const [devices, setDevices] = useState<Device[]>([])
  const [sessionId, setSessionId] = useState('')
  const [deviceId, setDeviceId] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  async function loadRecords() {
    setLoading(true)
    const result = await scansService.list({
      sessionId: sessionId || undefined,
      deviceId: deviceId || undefined,
      search: search || undefined,
    })
    setRecords(result)
    setLoading(false)
  }

  useEffect(() => {
    void Promise.all([sessionsService.list(), devicesService.list()]).then(
      ([sessionList, deviceList]) => {
        setSessions(sessionList)
        setDevices(deviceList)
      },
    )
    void loadRecords()
  }, [])

  const sessionNames = useMemo(
    () => Object.fromEntries(sessions.map((session) => [session.id, session.title])),
    [sessions],
  )
  const deviceNames = useMemo(
    () => Object.fromEntries(devices.map((device) => [device.id, device.name])),
    [devices],
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Logs"
        description="Permanent scan records bound to devices and sessions."
        actions={
          <ExportCsvButton
            filename="audit-logs.csv"
            rows={records}
            columns={[
              { key: 'studentId', label: 'Student ID' },
              { key: 'studentName', label: 'Name' },
              { key: 'studentEmail', label: 'Email' },
              { key: 'sessionId', label: 'Session ID' },
              { key: 'deviceId', label: 'Device ID' },
              { key: 'scannedAt', label: 'Scanned At' },
            ]}
          />
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          <Select value={sessionId} onChange={(event) => setSessionId(event.target.value)}>
            <option value="">All sessions</option>
            {sessions.map((session) => (
              <option key={session.id} value={session.id}>
                {session.title}
              </option>
            ))}
          </Select>
          <Select value={deviceId} onChange={(event) => setDeviceId(event.target.value)}>
            <option value="">All devices</option>
            {devices.map((device) => (
              <option key={device.id} value={device.id}>
                {device.name}
              </option>
            ))}
          </Select>
          <ScanRecordSearchInput value={search} onChange={setSearch} className="max-w-none" />
          <Button type="button" onClick={() => void loadRecords()}>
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
          deviceNames={deviceNames}
        />
      )}
    </div>
  )
}
