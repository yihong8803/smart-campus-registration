import type { SessionStatus } from '@/types'

export function getSessionStatusLabel(status: SessionStatus): string {
  return status === 'active' ? 'Active' : 'Inactive'
}

export function getToggleConfirmMessage(
  currentStatus: SessionStatus,
  sessionTitle: string,
): { title: string; message: string } {
  if (currentStatus === 'active') {
    return {
      title: 'Set session inactive?',
      message: `Deactivate "${sessionTitle}"? The scanner will stop accepting check-ins for this session.`,
    }
  }
  return {
    title: 'Set session active?',
    message: `Activate "${sessionTitle}"? Any other active session on this device will be set to inactive. Only one session can be active at a time.`,
  }
}
