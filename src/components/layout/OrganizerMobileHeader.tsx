import { Link } from 'react-router-dom'
import { Pencil } from 'lucide-react'
import { MobileBackLink } from '@/components/shared/MobileBackLink'
import { useOrganizerShell } from '@/contexts/OrganizerShellContext'
import { mobileEditLinkClass } from '@/lib/link-styles'

export function OrganizerMobileHeader() {
  const { mobileHeader } = useOrganizerShell()

  if (!mobileHeader) {
    return (
      <p className="page-title min-w-0 flex-1 truncate text-base font-semibold lg:hidden">
        Organizer Portal
      </p>
    )
  }

  const { title, backTo, backLabel, editTo, editLabel, rightAction } = mobileHeader

  return (
    <div className="flex min-w-0 flex-1 items-center gap-2 lg:hidden">
      {backTo && backLabel ? <MobileBackLink to={backTo} label={backLabel} /> : null}
      {editTo && editLabel ? (
        <Link to={editTo} className={mobileEditLinkClass} aria-label={editLabel}>
          <Pencil className="h-4 w-4 shrink-0" aria-hidden />
          <span className="sr-only">{editLabel}</span>
        </Link>
      ) : null}
      <p className="page-title min-w-0 flex-1 truncate text-base font-semibold">{title}</p>
      {rightAction ? <div className="shrink-0">{rightAction}</div> : null}
    </div>
  )
}

export function OrganizerDesktopHeader() {
  return (
    <div className="hidden min-w-0 flex-1 lg:block mt-5">
      <p className="page-title truncate text-lg font-semibold capitalize">Organizer Portal</p>
      <p className="text-xs text-muted-foreground">Real-time attendance management</p>
    </div>
  )
}
