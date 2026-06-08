import { Link } from 'react-router-dom'
import { format } from 'date-fns'
import { SessionStatusToggle } from '@/components/shared/SessionStatusToggle'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { textLinkClass } from '@/lib/link-styles'
import type { Session, SessionStatus } from '@/types'

interface OrganizerSessionsListProps {
  deviceId: string
  sessions: Session[]
  onStatusToggle: (sessionId: string, nextStatus: SessionStatus) => Promise<void>
}

export function OrganizerSessionsList({
  deviceId,
  sessions,
  onStatusToggle,
}: OrganizerSessionsListProps) {
  return (
    <>
      <ul className="space-y-3 md:hidden">
        {sessions.map((session) => (
          <li
            key={session.id}
            className="rounded-xl border border-border bg-card p-4 shadow-[var(--shadow-md)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-[var(--utp-slate)] break-words">{session.title}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">{session.typeLabel}</p>
              </div>
              <SessionStatusToggle
                sessionId={session.id}
                sessionTitle={session.title}
                status={session.status}
                onToggle={onStatusToggle}
              />
            </div>
            <dl className="mt-3 grid gap-2 text-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Start</dt>
                <dd className="text-right text-[var(--utp-slate)]">
                  {format(new Date(session.startAt), 'dd MMM yyyy, HH:mm')}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">End</dt>
                <dd className="text-right text-[var(--utp-slate)]">
                  {format(new Date(session.endAt), 'dd MMM yyyy, HH:mm')}
                </dd>
              </div>
            </dl>
            <div className="mt-4 flex flex-col gap-2 border-t border-border pt-3 sm:flex-row sm:gap-3">
              <Link
                to={`/organizer/devices/${deviceId}/sessions/${session.id}`}
                className={`${textLinkClass} inline-flex min-h-11 items-center justify-center rounded-lg border border-border bg-[var(--utp-surface)] px-4`}
              >
                View activity
              </Link>
              <Link
                to={`/organizer/devices/${deviceId}/sessions/${session.id}/edit`}
                className={`${textLinkClass} inline-flex min-h-11 items-center justify-center rounded-lg border border-border bg-[var(--utp-surface)] px-4`}
              >
                Edit session
              </Link>
            </div>
          </li>
        ))}
      </ul>

      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Start Time</TableHead>
              <TableHead>End Time</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sessions.map((session) => (
              <TableRow key={session.id}>
                <TableCell className="font-medium">{session.title}</TableCell>
                <TableCell>{session.typeLabel}</TableCell>
                <TableCell>{format(new Date(session.startAt), 'dd MMM yyyy, HH:mm')}</TableCell>
                <TableCell>{format(new Date(session.endAt), 'dd MMM yyyy, HH:mm')}</TableCell>
                <TableCell>
                  <SessionStatusToggle
                    sessionId={session.id}
                    sessionTitle={session.title}
                    status={session.status}
                    onToggle={onStatusToggle}
                  />
                </TableCell>
                <TableCell className="space-x-3 text-right">
                  <Link
                    to={`/organizer/devices/${deviceId}/sessions/${session.id}`}
                    className={textLinkClass}
                  >
                    View
                  </Link>
                  <Link
                    to={`/organizer/devices/${deviceId}/sessions/${session.id}/edit`}
                    className={textLinkClass}
                  >
                    Edit
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  )
}
