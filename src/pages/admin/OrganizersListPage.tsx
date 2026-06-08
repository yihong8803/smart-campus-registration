import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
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
import { primaryLinkClass, textLinkClass } from '@/lib/link-styles'
import { organizersService } from '@/services/organizers.service'
import type { OrganizerAccount } from '@/types'

export function OrganizersListPage() {
  const [organizers, setOrganizers] = useState<OrganizerAccount[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    void organizersService.list().then((result) => {
      setOrganizers(result)
      setLoading(false)
    })
  }, [])

  async function handleDeactivate(id: string) {
    await organizersService.deactivate(id)
    setOrganizers(await organizersService.list())
  }

  return (
    <div>
      <PageHeader
        title="Organizers"
        description="Manage organizer accounts and session assignments."
        actions={
          <Link to="/admin/organizers/new" className={primaryLinkClass}>
            <Plus className="h-4 w-4" />
            Add Organizer
          </Link>
        }
      />

      {loading ? (
        <p className="text-muted-foreground">Loading organizers...</p>
      ) : organizers.length === 0 ? (
        <EmptyState title="No organizers yet" />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Devices</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {organizers.map((organizer) => (
              <TableRow key={organizer.id}>
                <TableCell className="font-medium">{organizer.name}</TableCell>
                <TableCell>{organizer.email}</TableCell>
                <TableCell>
                  <Badge variant={organizer.isActive ? 'success' : 'muted'}>
                    {organizer.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </TableCell>
                <TableCell>{organizer.allowedDeviceIds.length}</TableCell>
                <TableCell className="space-x-3 text-right">
                  <Link
                    to={`/admin/organizers/${organizer.id}/edit`}
                    className={textLinkClass}
                  >
                    Edit
                  </Link>
                  {organizer.isActive ? (
                    <button
                      type="button"
                      className="cursor-pointer text-sm text-destructive hover:underline"
                      onClick={() => void handleDeactivate(organizer.id)}
                    >
                      Deactivate
                    </button>
                  ) : null}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  )
}
