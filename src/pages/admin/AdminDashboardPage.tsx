import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import { Activity, Cpu, ScanLine, Users } from 'lucide-react'
import { ScanTrendChart, SessionStatusChart } from '@/components/charts/DashboardCharts'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatCard } from '@/components/shared/StatCard'
import { AuditLogTable } from '@/components/shared/AuditLogTable'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { textLinkClass } from '@/lib/link-styles'
import { usePolling } from '@/hooks/usePolling'
import { devicesService } from '@/services/devices.service'
import { scansService } from '@/services/scans.service'
import { sessionsService } from '@/services/sessions.service'

export function AdminDashboardPage() {
  const fetchDashboard = useCallback(async () => {
    const [stats, trend, statusCounts, recentScans, sessions, devices] = await Promise.all([
      scansService.getDashboardStats(),
      scansService.getScanTrend(),
      scansService.getSessionStatusCounts(),
      scansService.getRecent(8),
      sessionsService.list(),
      devicesService.list(),
    ])

    const sessionNames = Object.fromEntries(sessions.map((session) => [session.id, session.title]))
    const deviceNames = Object.fromEntries(devices.map((device) => [device.id, device.name]))

    return { stats, trend, statusCounts, recentScans, sessionNames, deviceNames }
  }, [])

  const { data, loading } = usePolling(fetchDashboard)

  if (loading && !data) {
    return <p className="text-muted-foreground">Loading dashboard...</p>
  }

  if (!data) return null

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Dashboard"
        description="Overview of campus devices, sessions, and live scan activity."
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Active Sessions"
          value={data.stats.activeSessions}
          icon={Activity}
          description="Currently accepting scans"
        />
        <StatCard
          title="Scans Today"
          value={data.stats.totalScansToday}
          icon={ScanLine}
          description="All devices combined"
        />
        <StatCard
          title="Online Devices"
          value={data.stats.onlineDevices}
          icon={Cpu}
          description="Connected scanners"
        />
        <StatCard
          title="Organizers"
          value={data.stats.totalOrganizers}
          icon={Users}
          description="Active accounts"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <ScanTrendChart data={data.trend} />
        <SessionStatusChart data={data.statusCounts} />
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Scan Activity</CardTitle>
          <Link to="/admin/audit-logs" className={textLinkClass}>
            View all logs
          </Link>
        </CardHeader>
        <CardContent>
          <AuditLogTable
            records={data.recentScans}
            sessionNames={data.sessionNames}
            deviceNames={data.deviceNames}
          />
        </CardContent>
      </Card>
    </div>
  )
}
