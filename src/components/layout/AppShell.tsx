import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Activity,
  CalendarDays,
  Cpu,
  LayoutDashboard,
  LogOut,
  Menu,
  ScrollText,
  Users,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { OrganizerShellProvider } from '@/contexts/OrganizerShellContext'
import {
  OrganizerDesktopHeader,
  OrganizerMobileHeader,
} from '@/components/layout/OrganizerMobileHeader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { UserRole } from '@/types'

const adminNav = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/devices', label: 'Devices', icon: Cpu },
  { to: '/admin/sessions', label: 'Sessions', icon: CalendarDays },
  { to: '/admin/organizers', label: 'Organizers', icon: Users },
  { to: '/admin/audit-logs', label: 'Audit Logs', icon: ScrollText },
]

const organizerNav = [
  { to: '/organizer', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/organizer/devices', label: 'Devices', icon: Cpu },
  { to: '/organizer/audit-logs', label: 'Audit Logs', icon: ScrollText },
]

function AppShellLayout({ role }: { role: UserRole }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const navItems = role === 'admin' ? adminNav : organizerNav

  useEffect(() => {
    if (!mobileOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [mobileOpen])

  function handleLogout() {
    logout()
    navigate('/login')
  }

  const sidebar = (
    <aside
      className="flex h-full flex-col text-[var(--color-sidebar-foreground)]"
      style={{ background: 'var(--color-sidebar)' }}
    >
      <div className="safe-area-top border-b border-white/10 p-4 sm:p-6 mt-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--color-sidebar-active)]">
            <Activity className="h-5 w-5 text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold leading-tight">UTP Smart Registration</p>
            <p className="text-xs text-[var(--color-sidebar-muted)]">Campus Access Portal</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3 sm:p-4">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              cn(
                'flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-200',
                isActive
                  ? 'bg-[var(--color-sidebar-active)] text-white shadow-md'
                  : 'text-[var(--color-sidebar-muted)] hover:bg-[var(--color-sidebar-accent)] hover:text-white',
              )
            }
          >
            <item.icon className="h-4 w-4 shrink-0" />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="safe-area-bottom border-t border-white/10 p-3 sm:p-4">
        <div className="mb-3 rounded-lg bg-white/10 p-3">
          <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
          <p className="truncate text-xs text-[var(--color-sidebar-muted)]">{user?.email}</p>
          <Badge variant="tertiary" className="mt-2 capitalize">
            {user?.role}
          </Badge>
        </div>
        <Button
          variant="outline"
          className="min-h-11 w-full border-white/30 bg-transparent text-white shadow-none hover:bg-white/10 hover:text-white  mb-5"
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4" />
          Logout
        </Button>
      </div>
    </aside>
  )

  return (
    <div className="min-h-screen bg-background">
      <div className="flex min-h-screen">
        <div className="hidden w-72 shrink-0 lg:block">{sidebar}</div>
        {mobileOpen ? (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              type="button"
              className="absolute inset-0 bg-[var(--utp-slate)]/40"
              aria-label="Close menu"
              onClick={() => setMobileOpen(false)}
            />
            <div className="safe-area-x absolute left-0 top-0 h-full w-[min(18rem,calc(100vw-1rem))] shadow-[var(--shadow-lg)]">
              {sidebar}
            </div>
          </div>
        ) : null}
        <div className="flex min-h-screen min-w-0 flex-1 flex-col">
          <header className="safe-area-top sticky top-0 z-40 border-b border-border bg-white/95 px-3 py-3 backdrop-blur-sm sm:px-4 sm:py-4 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              {role === 'organizer' ? (
                <>
                  <OrganizerMobileHeader />
                  <OrganizerDesktopHeader />
                </>
              ) : (
                <div className="min-w-0 flex-1">
                  <p className="page-title truncate text-base font-semibold capitalize sm:text-lg">
                    {role} Portal
                  </p>
                  <p className="hidden text-xs text-muted-foreground sm:block">
                    Real-time attendance management
                  </p>
                </div>
              )}
            </div>
          </header>
          <main className="app-main-surface safe-area-bottom max-lg:pt-[10px] flex-1 p-3 pb-24 sm:p-4 sm:pb-24 lg:p-8 lg:pb-8">
            <Outlet />
          </main>
        </div>
      </div>

      <Button
        type="button"
        variant="default"
        size="icon"
        className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] left-4 z-50 h-14 w-14 rounded-full shadow-[var(--shadow-lg)] lg:hidden"
        onClick={() => setMobileOpen((open) => !open)}
        aria-expanded={mobileOpen}
        aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
      >
        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>
    </div>
  )
}

export function AppShell({ role }: { role: UserRole }) {
  if (role === 'organizer') {
    return (
      <OrganizerShellProvider>
        <AppShellLayout role={role} />
      </OrganizerShellProvider>
    )
  }

  return <AppShellLayout role={role} />
}
