import { format } from 'date-fns'
import { EmptyState } from '@/components/shared/EmptyState'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { ScanRecord } from '@/types'

interface AuditLogTableProps {
  records: ScanRecord[]
  showSession?: boolean
  showDevice?: boolean
  sessionNames?: Record<string, string>
  deviceNames?: Record<string, string>
  emptyDescription?: string
}

export function AuditLogTable({
  records,
  showSession = true,
  showDevice = true,
  sessionNames = {},
  deviceNames = {},
  emptyDescription = 'Try adjusting your filters.',
}: AuditLogTableProps) {
  if (records.length === 0) {
    return <EmptyState title="No scan records found" description={emptyDescription} />
  }

  return (
    <>
      <ul className="space-y-3 md:hidden">
        {records.map((record) => (
          <li
            key={record.id}
            className="rounded-xl border border-border bg-[var(--utp-surface)] p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="font-medium capitalize text-[var(--utp-slate)] break-words">
                {record.studentName}
              </p>
              <span className="shrink-0 font-mono text-xs text-muted-foreground">
                {record.studentId}
              </span>
            </div>
            <a
              href={`mailto:${record.studentEmail}`}
              className="mt-1 block text-sm text-primary break-all hover:underline"
            >
              {record.studentEmail}
            </a>
            {showSession ? (
              <p className="mt-2 text-sm text-muted-foreground">
                <span className="font-medium text-[var(--utp-slate)]">Session: </span>
                {sessionNames[record.sessionId] ?? record.sessionId}
              </p>
            ) : null}
            {showDevice ? (
              <p className="mt-1 text-sm text-muted-foreground">
                <span className="font-medium text-[var(--utp-slate)]">Device: </span>
                {deviceNames[record.deviceId] ?? record.deviceId}
              </p>
            ) : null}
            <p className="mt-2 text-xs text-muted-foreground">
              {format(new Date(record.scannedAt), 'dd MMM yyyy, HH:mm:ss')}
            </p>
          </li>
        ))}
      </ul>

      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              {showSession ? <TableHead>Session</TableHead> : null}
              {showDevice ? <TableHead>Device</TableHead> : null}
              <TableHead>Scanned At</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {records.map((record) => (
              <TableRow key={record.id}>
                <TableCell className="font-mono">{record.studentId}</TableCell>
                <TableCell className="capitalize">{record.studentName}</TableCell>
                <TableCell className="max-w-[12rem] truncate sm:max-w-none">
                  {record.studentEmail}
                </TableCell>
                {showSession ? (
                  <TableCell>{sessionNames[record.sessionId] ?? record.sessionId}</TableCell>
                ) : null}
                {showDevice ? (
                  <TableCell>{deviceNames[record.deviceId] ?? record.deviceId}</TableCell>
                ) : null}
                <TableCell className="whitespace-nowrap">
                  {format(new Date(record.scannedAt), 'dd MMM yyyy, HH:mm:ss')}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  )
}
