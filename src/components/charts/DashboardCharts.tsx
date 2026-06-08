import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { ScanTrendPoint, SessionStatusCount } from '@/types'
import { getSessionStatusLabel } from '@/lib/session-status'

const tooltipStyle = {
  backgroundColor: 'var(--utp-white)',
  border: '1px solid var(--utp-border)',
  borderRadius: '8px',
  boxShadow: 'var(--shadow-md)',
  color: 'var(--utp-slate)',
}

export function ScanTrendChart({ data }: { data: ScanTrendPoint[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Scans Over Time</CardTitle>
      </CardHeader>
      <CardContent className="h-52 sm:h-72">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ left: -12, right: 4, top: 8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--utp-border)" />
            <XAxis
              dataKey="hour"
              stroke="var(--utp-slate-muted)"
              tick={{ fontSize: 10 }}
              interval="preserveStartEnd"
            />
            <YAxis stroke="var(--utp-slate-muted)" allowDecimals={false} tick={{ fontSize: 12 }} />
            <Tooltip contentStyle={tooltipStyle} />
            <Line
              type="monotone"
              dataKey="scans"
              stroke="var(--color-chart-primary)"
              strokeWidth={2.5}
              dot={{ r: 4, fill: 'var(--color-chart-secondary)' }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

export function SessionStatusChart({ data }: { data: SessionStatusCount[] }) {
  const chartData = data.map((item) => ({
    ...item,
    label: getSessionStatusLabel(item.status),
  }))

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sessions by Status</CardTitle>
      </CardHeader>
      <CardContent className="h-52 sm:h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ left: -12, right: 4, top: 8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--utp-border)" />
            <XAxis dataKey="label" stroke="var(--utp-slate-muted)" tick={{ fontSize: 10 }} />
            <YAxis stroke="var(--utp-slate-muted)" allowDecimals={false} tick={{ fontSize: 12 }} />
            <Tooltip contentStyle={tooltipStyle} />
            <Bar
              dataKey="count"
              fill="var(--color-chart-primary)"
              radius={[6, 6, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
