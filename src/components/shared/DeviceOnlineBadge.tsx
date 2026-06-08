import { Badge } from '@/components/ui/badge'

export function DeviceOnlineBadge({ isOnline }: { isOnline: boolean }) {
  return (
    <Badge variant={isOnline ? 'success' : 'muted'}>
      {isOnline ? 'Online' : 'Offline'}
    </Badge>
  )
}
