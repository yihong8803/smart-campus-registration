import { Link } from 'react-router-dom'
import { primaryLinkClass } from '@/lib/link-styles'

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-4 text-center">
      <h1 className="page-title text-6xl font-bold">404</h1>
      <p className="text-muted-foreground">The page you requested does not exist.</p>
      <Link to="/login" className={primaryLinkClass}>
        Back to Login
      </Link>
    </div>
  )
}
