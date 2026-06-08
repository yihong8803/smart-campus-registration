import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Cpu, ChevronRight } from 'lucide-react'
import { DeviceOnlineBadge } from '@/components/shared/DeviceOnlineBadge'
import { EmptyState } from '@/components/shared/EmptyState'
import { PageHeader } from '@/components/shared/PageHeader'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { useAuth } from '@/contexts/AuthContext'
import { devicesService } from '@/services/devices.service'
import { sessionsService } from '@/services/sessions.service'
import type { Device } from '@/types'

export function OrganizerDevicesPage() {
  const { user } = useAuth()
  const [devices, setDevices] = useState<Device[]>([])
  const [activeByDevice, setActiveByDevice] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    void devicesService.listForOrganizer(user.id).then(async (deviceList) => {
      setDevices(deviceList)
      const activeMap: Record<string, string> = {}
      for (const device of deviceList) {
        const active = await sessionsService.getActiveForDevice(device.id)
        if (active) activeMap[device.id] = active.title
      }
      setActiveByDevice(activeMap)
      setLoading(false)
    })
  }, [user])

  return (
    <div>
      <PageHeader
        title="My Devices"
        description="Select a device to view and manage its sessions. Access is granted by admin."
      />

      {loading ? (
        <p className="text-muted-foreground">Loading devices...</p>
      ) : devices.length === 0 ? (
        <EmptyState
          title="No devices assigned"
          description="Ask an admin to add you to a device allowlist before managing sessions."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {devices.map((device) => (
            <Link
              key={device.id}
              to={`/organizer/devices/${device.id}/sessions`}
              className="group cursor-pointer"
            >
              <Card className="h-full transition-shadow hover:shadow-[var(--shadow-lg)]">
                <CardContent className="flex items-start justify-between gap-3 p-4 sm:gap-4 sm:p-6">
                  <div className="flex gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--utp-blue-light)]">
                      <Cpu className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold text-[var(--utp-slate)] group-hover:text-primary">
                        {device.name}
                      </p>
                      <p className="text-sm text-muted-foreground">{device.venue}</p>
                      <p className="text-xs text-muted-foreground">{device.location}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <DeviceOnlineBadge isOnline={device.isOnline} />
                        <Badge variant={device.isActive ? 'success' : 'muted'}>
                          {device.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                      {activeByDevice[device.id] ? (
                        <p className="mt-2 text-xs font-medium text-[var(--utp-brown)]">
                          Live session: {activeByDevice[device.id]}
                        </p>
                      ) : (
                        <p className="mt-2 text-xs text-muted-foreground">No active session</p>
                      )}
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
