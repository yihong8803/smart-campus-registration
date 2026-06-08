import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import { Activity, Cpu, ScanLine } from 'lucide-react'
import { ScanTrendChart, SessionStatusChart } from '@/components/charts/DashboardCharts'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatCard } from '@/components/shared/StatCard'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { textLinkClass } from '@/lib/link-styles'
import { useAuth } from '@/contexts/AuthContext'
import { usePolling } from '@/hooks/usePolling'
import { devicesService } from '@/services/devices.service'
import { scansService } from '@/services/scans.service'
import { sessionsService } from '@/services/sessions.service'

export function OrganizerDashboardPage() {
  const { user } = useAuth()

  const fetchDashboard = useCallback(async () => {
    if (!user) throw new Error('Not authenticated')
    const devices = await devicesService.listForOrganizer(user.id)
    const deviceIds = devices.map((d) => d.id)

    const allSessions = (
      await Promise.all(deviceIds.map((id) => sessionsService.listByDevice(id)))
    ).flat()

    const sessionIds = allSessions.map((s) => s.id)
    const [stats, trend, statusCounts] = await Promise.all([
      scansService.getDashboardStats(sessionIds),
      scansService.getScanTrend(sessionIds),
      scansService.getSessionStatusCounts(sessionIds),
    ])

    return { devices, allSessions, stats, trend, statusCounts }
  }, [user])

  const { data, loading } = usePolling(fetchDashboard, 8000, Boolean(user))

  if (loading && !data) {
    return <p className="text-muted-foreground">Loading dashboard...</p>
  }

  if (!data) return null

  const activeSessions = data.allSessions.filter((s) => s.status === 'active')

  return (
    <div className="space-y-6">
      <PageHeader
        title="Organizer Dashboard"
        description="Overview of your assigned devices and session activity."
        actions={
          <Link to="/organizer/devices" className={textLinkClass}>
            Go to My Devices →
          </Link>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="Assigned Devices" value={data.devices.length} icon={Cpu} />
        <StatCard title="Active Sessions" value={activeSessions.length} icon={Activity} />
        <StatCard title="Scans Today" value={data.stats.totalScansToday} icon={ScanLine} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <ScanTrendChart data={data.trend} />
        <SessionStatusChart data={data.statusCounts} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your Devices</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {data.devices.length === 0 ? (
            <p className="text-sm text-muted-foreground">No devices assigned yet.</p>
          ) : (
            data.devices.map((device) => {
              const deviceSessions = data.allSessions.filter((s) => s.deviceId === device.id)
              const active = deviceSessions.find((s) => s.status === 'active')
              return (
                <Link
                  key={device.id}
                  to={`/organizer/devices/${device.id}/sessions`}
                  className="flex flex-col gap-3 rounded-lg border border-border bg-[var(--utp-surface)] p-4 transition-colors hover:bg-[var(--utp-blue-light)]/50 cursor-pointer sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-[var(--utp-slate)] break-words">{device.name}</p>
                    <p className="text-sm text-muted-foreground break-words">
                      {deviceSessions.length} session(s)
                      {active ? ` · Active: ${active.title}` : ''}
                    </p>
                  </div>
                  <span className={`${textLinkClass} shrink-0 self-start sm:self-center`}>Manage</span>
                </Link>
              )
            })
          )}
        </CardContent>
      </Card>
    </div>
  )
}
