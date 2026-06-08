import { MobileBackLink } from '@/components/shared/MobileBackLink'

interface MobilePageBarProps {
  backTo: string
  backLabel: string
  title?: string
  action?: React.ReactNode
}

/** Top row for phone: back (left), optional title (center), optional action (right). */
export function MobilePageBar({ backTo, backLabel, title, action }: MobilePageBarProps) {
  return (
    <div className="mb-4 flex items-center gap-2 lg:hidden">
      <MobileBackLink to={backTo} label={backLabel} />
      {title ? (
        <h1 className="page-title min-w-0 flex-1 truncate text-center text-lg font-bold">{title}</h1>
      ) : (
        <div className="flex-1" />
      )}
      {action ? <div className="shrink-0">{action}</div> : <div className="w-11 shrink-0" aria-hidden />}
    </div>
  )
}
