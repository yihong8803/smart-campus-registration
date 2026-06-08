import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { SessionStatusToggle } from '@/components/shared/SessionStatusToggle'
import { EmptyState } from '@/components/shared/EmptyState'
import { PageHeader } from '@/components/shared/PageHeader'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { devicesService } from '@/services/devices.service'
import { sessionsService } from '@/services/sessions.service'
import type { Device, Session, SessionStatus } from '@/types'
import { primaryLinkClass, textLinkClass } from '@/lib/link-styles'
import { format } from 'date-fns'

export function AdminSessionsListPage() {
  const [sessions, setSessions] = useState<Session[]>([])
  const [devices, setDevices] = useState<Device[]>([])
  const [statusFilter, setStatusFilter] = useState<SessionStatus | 'all'>('all')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    void Promise.all([sessionsService.list(), devicesService.list()]).then(
      ([sessionList, deviceList]) => {
        setSessions(sessionList)
        setDevices(deviceList)
        setLoading(false)
      },
    )
  }, [])

  const deviceMap = useMemo(
    () => Object.fromEntries(devices.map((device) => [device.id, device.name])),
    [devices],
  )

  const filteredSessions = sessions.filter((session) => {
    const matchesStatus = statusFilter === 'all' || session.status === statusFilter
    const matchesSearch =
      session.title.toLowerCase().includes(search.toLowerCase()) ||
      session.typeLabel.toLowerCase().includes(search.toLowerCase())
    return matchesStatus && matchesSearch
  })

  async function handleStatusToggle(sessionId: string, nextStatus: SessionStatus) {
    await sessionsService.setSessionStatus(sessionId, nextStatus)
    setSessions(await sessionsService.list())
  }

  return (
    <div>
      <PageHeader
        title="Sessions"
        description="Manage all campus sessions and override active states."
        actions={
          <Link to="/admin/sessions/new" className={primaryLinkClass}>
            <Plus className="h-4 w-4" />
            Create Session
          </Link>
        }
      />

      <div className="mb-4 flex flex-col gap-3 md:flex-row">
        <Input
          placeholder="Search sessions..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="md:max-w-sm"
        />
        <Select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value as SessionStatus | 'all')}
          className="md:max-w-xs"
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </Select>
      </div>

      {loading ? (
        <p className="text-muted-foreground">Loading sessions...</p>
      ) : filteredSessions.length === 0 ? (
        <EmptyState title="No sessions found" />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Device</TableHead>
              <TableHead>Schedule</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredSessions.map((session) => (
              <TableRow key={session.id}>
                <TableCell className="font-medium">{session.title}</TableCell>
                <TableCell>{session.typeLabel}</TableCell>
                <TableCell>{deviceMap[session.deviceId] ?? session.deviceId}</TableCell>
                <TableCell>
                  {format(new Date(session.startAt), 'dd MMM HH:mm')} -{' '}
                  {format(new Date(session.endAt), 'dd MMM HH:mm')}
                </TableCell>
                <TableCell>
                  <SessionStatusToggle
                    sessionId={session.id}
                    sessionTitle={session.title}
                    status={session.status}
                    onToggle={handleStatusToggle}
                  />
                </TableCell>
                <TableCell className="space-x-3 text-right">
                  <Link
                    to={`/admin/sessions/${session.id}`}
                    className={textLinkClass}
                  >
                    View
                  </Link>
                  <Link
                    to={`/admin/sessions/${session.id}/edit`}
                    className={textLinkClass}
                  >
                    Edit
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  )
}
