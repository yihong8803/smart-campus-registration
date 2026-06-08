import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { OrganizerSessionsList } from '@/components/organizer/OrganizerSessionsList'
import { EmptyState } from '@/components/shared/EmptyState'
import { PageHeader } from '@/components/shared/PageHeader'
import { useAuth } from '@/contexts/AuthContext'
import { useOrganizerMobileHeader } from '@/contexts/OrganizerShellContext'
import { iconPrimaryLinkClass, primaryLinkClass } from '@/lib/link-styles'
import { devicesService } from '@/services/devices.service'
import { sessionsService } from '@/services/sessions.service'
import type { Device, Session, SessionStatus } from '@/types'

export function OrganizerDeviceSessionsPage() {
  const { deviceId = '' } = useParams()
  const { user } = useAuth()
  const [device, setDevice] = useState<Device | null>(null)
  const [sessions, setSessions] = useState<Session[]>([])
  const [loading, setLoading] = useState(true)
  const [denied, setDenied] = useState(false)

  const createSessionPath = `/organizer/devices/${deviceId}/sessions/new`

  const mobileHeader = useMemo(() => {
    if (!device) return null
    return {
      title: device.name,
      backTo: '/organizer/devices',
      backLabel: 'Back to My Devices',
      rightAction: (
        <Link to={createSessionPath} className={iconPrimaryLinkClass} aria-label="Create session">
          <Plus className="h-5 w-5" />
        </Link>
      ),
    }
  }, [device, createSessionPath])

  useOrganizerMobileHeader(mobileHeader)

  async function load() {
    if (!user) return
    const deviceData = await devicesService.getById(deviceId)
    if (!deviceData || !(await devicesService.canOrganizerAccessAsync(user.id, deviceId))) {
      setDenied(true)
      setLoading(false)
      return
    }
    setDevice(deviceData)
    setSessions(await sessionsService.listByDevice(deviceId))
    setLoading(false)
  }

  useEffect(() => {
    void load()
  }, [deviceId, user])

  async function handleStatusToggle(sessionId: string, nextStatus: SessionStatus) {
    await sessionsService.setSessionStatus(sessionId, nextStatus)
    await load()
  }

  if (!user) return <Navigate to="/login" replace />
  if (denied) return <Navigate to="/organizer/devices" replace />

  if (loading) {
    return <p className="text-muted-foreground">Loading sessions...</p>
  }

  if (!device) return null

  return (
    <div>
      <div className="hidden lg:block">
        <PageHeader
          title={device.name}
          actions={
            <Link to={createSessionPath} className={primaryLinkClass}>
              <Plus className="h-4 w-4" />
              Create Session
            </Link>
          }
        />
      </div>

      {sessions.length === 0 ? (
        <EmptyState title="No sessions yet" description="Create the first session for this device." />
      ) : (
        <OrganizerSessionsList
          deviceId={deviceId}
          sessions={sessions}
          onStatusToggle={handleStatusToggle}
        />
      )}
    </div>
  )
}
