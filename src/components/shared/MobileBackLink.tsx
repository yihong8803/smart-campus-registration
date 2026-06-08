import { ChevronLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

interface MobileBackLinkProps {
  to: string
  label: string
  className?: string
}

export function MobileBackLink({ to, label, className }: MobileBackLinkProps) {
  return (
    <Link
      to={to}
      aria-label={label}
      className={cn(
        'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border bg-white text-primary shadow-sm transition-colors hover:bg-[var(--utp-blue-light)]/50 lg:hidden',
        className,
      )}
    >
      <ChevronLeft className="h-5 w-5" aria-hidden />
    </Link>
  )
}
