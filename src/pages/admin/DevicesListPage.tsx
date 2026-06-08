import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { DeviceOnlineBadge } from '@/components/shared/DeviceOnlineBadge'
import { EmptyState } from '@/components/shared/EmptyState'
import { PageHeader } from '@/components/shared/PageHeader'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { devicesService } from '@/services/devices.service'
import { primaryLinkClass, textLinkClass } from '@/lib/link-styles'
import type { Device } from '@/types'

export function DevicesListPage() {
  const [devices, setDevices] = useState<Device[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    void devicesService.list().then((result) => {
      setDevices(result)
      setLoading(false)
    })
  }, [])

  return (
    <div>
      <PageHeader
        title="Devices"
        description="Manage IoT scanners and device portal links."
        actions={
          <Link to="/admin/devices/new" className={primaryLinkClass}>
            <Plus className="h-4 w-4" />
            Add Device
          </Link>
        }
      />

      {loading ? (
        <p className="text-muted-foreground">Loading devices...</p>
      ) : devices.length === 0 ? (
        <EmptyState title="No devices yet" description="Register your first scanner device." />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Venue</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Connection</TableHead>
              <TableHead>Portal</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {devices.map((device) => (
              <TableRow key={device.id}>
                <TableCell className="font-medium">{device.name}</TableCell>
                <TableCell>{device.venue}</TableCell>
                <TableCell>
                  <Badge variant={device.isActive ? 'success' : 'muted'}>
                    {device.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <DeviceOnlineBadge isOnline={device.isOnline} />
                </TableCell>
                <TableCell className="font-mono text-xs">{device.portalUrl}</TableCell>
                <TableCell className="text-right">
                  <Link to={`/admin/devices/${device.id}`} className={textLinkClass}>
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
