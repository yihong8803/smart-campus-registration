import { useCallback, useMemo, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ScanTrendChart } from '@/components/charts/DashboardCharts'
import { ExportCsvButton } from '@/components/shared/ExportCsvButton'
import { PageHeader } from '@/components/shared/PageHeader'
import { SessionStatusToggle } from '@/components/shared/SessionStatusToggle'
import { AuditLogTable } from '@/components/shared/AuditLogTable'
import { ScanRecordSearchInput } from '@/components/shared/ScanRecordSearchInput'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { filterScanRecordsBySearch } from '@/lib/scan-filter'
import { outlineLinkClass } from '@/lib/link-styles'
import { useAuth } from '@/contexts/AuthContext'
import { useOrganizerMobileHeader } from '@/contexts/OrganizerShellContext'
import { usePolling } from '@/hooks/usePolling'
import { devicesService } from '@/services/devices.service'
import { scansService } from '@/services/scans.service'
import { sessionsService } from '@/services/sessions.service'
import type { SessionStatus } from '@/types'
import { format } from 'date-fns'

export function OrganizerSessionDetailPage() {
  const { deviceId = '', sessionId = '' } = useParams()
  const { user } = useAuth()
  const [searchQuery, setSearchQuery] = useState('')

  const fetchSessionDetail = useCallback(async () => {
    const session = await sessionsService.getById(sessionId)
    if (!session) throw new Error('Session not found')
    if (!user || !(await devicesService.canOrganizerAccessAsync(user.id, deviceId))) {
      throw new Error('Access denied')
    }
    if (session.deviceId !== deviceId) throw new Error('Access denied')

    const device = await devicesService.getById(deviceId)

    const [records, trend] = await Promise.all([
      scansService.list({ sessionId }),
      scansService.getScanTrend([sessionId]),
    ])

    return {
      session,
      records,
      trend,
      deviceName: device?.name ?? deviceId,
    }
  }, [sessionId, deviceId, user])

  const { data, loading, error, refresh } = usePolling(fetchSessionDetail, 8000, Boolean(user))

  const filteredRecords = useMemo(
    () => filterScanRecordsBySearch(data?.records ?? [], searchQuery),
    [data?.records, searchQuery],
  )

  const mobileHeader = useMemo(() => {
    if (!data) return null
    return {
      title: data.deviceName,
      backTo: `/organizer/devices/${deviceId}/sessions`,
      backLabel: 'Back to Sessions',
      editTo: `/organizer/devices/${deviceId}/sessions/${sessionId}/edit`,
      editLabel: 'Edit session',
    }
  }, [data, deviceId, sessionId])

  useOrganizerMobileHeader(mobileHeader)

  if (!user) return <Navigate to="/login" replace />
  if (error === 'Access denied') return <Navigate to="/organizer/devices" replace />

  if (loading && !data) {
    return <p className="text-muted-foreground">Loading session activity...</p>
  }

  if (!data) {
    return <p className="text-destructive">Session not found.</p>
  }

  const { session, records, trend } = data

  async function handleStatusToggle(id: string, nextStatus: SessionStatus) {
    await sessionsService.setSessionStatus(id, nextStatus)
    await refresh()
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="lg:hidden">
        <h2 className="page-title text-lg font-bold break-words">{session.title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{session.typeLabel}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <SessionStatusToggle
            sessionId={session.id}
            sessionTitle={session.title}
            status={session.status}
            onToggle={handleStatusToggle}
          />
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
        </div>
      </div>

      <div className="hidden lg:block">
        <PageHeader
          title={session.title}
          description={`${session.typeLabel} · Activity details`}
          actions={
            <>
              <SessionStatusToggle
                sessionId={session.id}
                sessionTitle={session.title}
                status={session.status}
                onToggle={handleStatusToggle}
              />
              <Link
                to={`/organizer/devices/${deviceId}/sessions/${session.id}/edit`}
                className={outlineLinkClass}
              >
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
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Total Scans</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold text-[var(--utp-slate)] sm:text-3xl">
            {records.length}
          </CardContent>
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
          <ScanRecordSearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            className="w-full max-w-none sm:max-w-md"
          />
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
