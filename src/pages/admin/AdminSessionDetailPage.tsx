import { useCallback, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ScanTrendChart } from '@/components/charts/DashboardCharts'
import { ExportCsvButton } from '@/components/shared/ExportCsvButton'
import { PageHeader } from '@/components/shared/PageHeader'
import { SessionStatusToggle } from '@/components/shared/SessionStatusToggle'
import { AuditLogTable } from '@/components/shared/AuditLogTable'
import { ScanRecordSearchInput } from '@/components/shared/ScanRecordSearchInput'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { filterScanRecordsBySearch } from '@/lib/scan-filter'
import { outlineLinkClass } from '@/lib/link-styles'
import { usePolling } from '@/hooks/usePolling'
import { devicesService } from '@/services/devices.service'
import { scansService } from '@/services/scans.service'
import { sessionsService } from '@/services/sessions.service'
import type { SessionStatus } from '@/types'
import { format } from 'date-fns'

export function AdminSessionDetailPage() {
  const { id = '' } = useParams()
  const [searchQuery, setSearchQuery] = useState('')

  const fetchSessionDetail = useCallback(async () => {
    const session = await sessionsService.getById(id)
    if (!session) throw new Error('Session not found')

    const [records, trend, device] = await Promise.all([
      scansService.list({ sessionId: id }),
      scansService.getScanTrend([id]),
      devicesService.getById(session.deviceId),
    ])

    return { session, records, trend, deviceName: device?.name ?? session.deviceId }
  }, [id])

  const { data, loading, refresh } = usePolling(fetchSessionDetail)

  const filteredRecords = useMemo(
    () => filterScanRecordsBySearch(data?.records ?? [], searchQuery),
    [data?.records, searchQuery],
  )

  if (loading && !data) {
    return <p className="text-muted-foreground">Loading session...</p>
  }

  if (!data) {
    return <p className="text-destructive">Session not found.</p>
  }

  const { session, records, trend, deviceName } = data

  async function handleStatusToggle(sessionId: string, nextStatus: SessionStatus) {
    await sessionsService.setSessionStatus(sessionId, nextStatus)
    await refresh()
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={session.title}
        description={`${session.typeLabel} · ${deviceName}`}
        actions={
          <>
            <SessionStatusToggle
              sessionId={session.id}
              sessionTitle={session.title}
              status={session.status}
              onToggle={handleStatusToggle}
            />
            <Link to={`/admin/sessions/${session.id}/edit`} className={outlineLinkClass}>
              Edit Session
            </Link>
            <ExportCsvButton
              filename={`session-${session.id}-attendance.csv`}
              rows={filteredRecords}
              columns={[
                { key: 'studentId', label: 'Student ID' },
                { key: 'studentName', label: 'Name' },
                { key: 'studentEmail', label: 'Email' },
                { key: 'scannedAt', label: 'Scanned At' },
              ]}
            />
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Total Scans</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-bold text-[var(--utp-slate)]">{records.length}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Start</CardTitle>
          </CardHeader>
          <CardContent>{format(new Date(session.startAt), 'dd MMM yyyy, HH:mm')}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>End</CardTitle>
          </CardHeader>
          <CardContent>{format(new Date(session.endAt), 'dd MMM yyyy, HH:mm')}</CardContent>
        </Card>
      </div>

      <ScanTrendChart data={trend} />

      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle>Activity Records</CardTitle>
          <ScanRecordSearchInput value={searchQuery} onChange={setSearchQuery} />
        </CardHeader>
        <CardContent>
          <AuditLogTable
            records={filteredRecords}
            showSession={false}
            showDevice={false}
            emptyDescription={
              searchQuery.trim()
                ? 'No records match your search. Try a different name, student ID, or email.'
                : 'No scan records for this session yet.'
            }
          />
        </CardContent>
      </Card>
    </div>
  )
}
