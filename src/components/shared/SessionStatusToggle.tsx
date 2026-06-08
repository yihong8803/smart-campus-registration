import { useState } from 'react'
import { SessionStatusBadge } from '@/components/shared/SessionStatusBadge'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { getToggleConfirmMessage } from '@/lib/session-status'
import type { SessionStatus } from '@/types'

interface SessionStatusToggleProps {
  sessionId: string
  sessionTitle: string
  status: SessionStatus
  onToggle: (sessionId: string, nextStatus: SessionStatus) => Promise<void>
}

export function SessionStatusToggle({
  sessionId,
  sessionTitle,
  status,
  onToggle,
}: SessionStatusToggleProps) {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const { title, message } = getToggleConfirmMessage(status, sessionTitle)
  const nextStatus: SessionStatus = status === 'active' ? 'inactive' : 'active'

  async function handleConfirm() {
    setLoading(true)
    try {
      await onToggle(sessionId, nextStatus)
      setConfirmOpen(false)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <button
        type="button"
        className="cursor-pointer rounded-full transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
        disabled={loading}
        onClick={() => setConfirmOpen(true)}
        title={`Click to set ${nextStatus}`}
      >
        <SessionStatusBadge status={status} />
      </button>
      <ConfirmDialog
        open={confirmOpen}
        title={title}
        message={message}
        confirmLabel={nextStatus === 'active' ? 'Set Active' : 'Set Inactive'}
        onConfirm={() => void handleConfirm()}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  )
}
