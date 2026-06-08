import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Activity } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('admin@utp.edu.my')
  const [password, setPassword] = useState('admin123')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/organizer'} replace />
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const authUser = await login(email, password)
      navigate(authUser.role === 'admin' ? '/admin' : '/organizer')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen">
      <div
        className="hidden flex-1 flex-col justify-between p-12 text-white lg:flex"
        style={{ background: 'linear-gradient(160deg, var(--utp-blue) 0%, #051d42 55%, var(--utp-slate) 100%)' }}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--utp-brown)]">
            <Activity className="h-6 w-6" />
          </div>
          <span className="text-lg font-bold">UTP Smart Registration</span>
        </div>
        <div className="max-w-md space-y-4">
          <h1 className="font-display text-4xl font-bold leading-tight">
            Campus access & attendance, simplified.
          </h1>
          <p className="text-white/80">
            Manage IoT scanners, sessions, and real-time check-ins from one professional dashboard.
          </p>
        </div>
        <p className="text-sm text-white/50">Universiti Teknologi PETRONAS</p>
      </div>

      <div className="flex flex-1 items-center justify-center bg-background p-6">
        <Card className="w-full max-w-md border-border shadow-[var(--shadow-lg)]">
          <CardHeader className="border-0 pb-2 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--utp-blue-light)] lg:hidden">
              <Activity className="h-7 w-7 text-primary" />
            </div>
            <CardTitle className="text-2xl">Welcome back</CardTitle>
            <CardDescription>Sign in to the admin or organizer portal</CardDescription>
          </CardHeader>
          <CardContent className="border-0 pt-2">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
              </div>
              {error ? <p className="text-sm text-destructive">{error}</p> : null}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>
            <div className="mt-6 rounded-lg border border-border bg-[var(--utp-surface)] p-4 text-xs text-muted-foreground">
              <p className="font-semibold text-foreground">Demo accounts</p>
              <p className="mt-2">Admin: admin@utp.edu.my / admin123</p>
              <p>Organizer: organizer@utp.edu.my / org123</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
