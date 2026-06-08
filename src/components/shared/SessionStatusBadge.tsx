import { getSessionStatusLabel } from '@/lib/session-status'
import { Badge } from '@/components/ui/badge'
import type { SessionStatus } from '@/types'

const variantMap: Record<SessionStatus, 'success' | 'muted'> = {
  active: 'success',
  inactive: 'muted',
}

export function SessionStatusBadge({ status }: { status: SessionStatus }) {
  return <Badge variant={variantMap[status]}>{getSessionStatusLabel(status)}</Badge>
}
