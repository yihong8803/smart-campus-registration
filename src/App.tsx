import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '@/contexts/AuthContext'
import { AppShell } from '@/components/layout/AppShell'
import { ProtectedRoute } from '@/routes/ProtectedRoute'
import { LoginPage } from '@/pages/auth/LoginPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage'
import { DevicesListPage } from '@/pages/admin/DevicesListPage'
import { DeviceFormPage } from '@/pages/admin/DeviceFormPage'
import { AdminSessionsListPage } from '@/pages/admin/AdminSessionsListPage'
import { AdminSessionFormPage } from '@/pages/admin/AdminSessionFormPage'
import { AdminSessionDetailPage } from '@/pages/admin/AdminSessionDetailPage'
import { OrganizersListPage } from '@/pages/admin/OrganizersListPage'
import { OrganizerFormPage } from '@/pages/admin/OrganizerFormPage'
import { AdminAuditLogsPage } from '@/pages/admin/AdminAuditLogsPage'
import { OrganizerDashboardPage } from '@/pages/organizer/OrganizerDashboardPage'
import { OrganizerDevicesPage } from '@/pages/organizer/OrganizerDevicesPage'
import { OrganizerDeviceSessionsPage } from '@/pages/organizer/OrganizerDeviceSessionsPage'
import { OrganizerSessionFormPage } from '@/pages/organizer/OrganizerSessionFormPage'
import { OrganizerSessionDetailPage } from '@/pages/organizer/OrganizerSessionDetailPage'
import { OrganizerAuditLogsPage } from '@/pages/organizer/OrganizerAuditLogsPage'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<Navigate to="/login" replace />} />

          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route element={<AppShell role="admin" />}>
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/admin/devices" element={<DevicesListPage />} />
              <Route path="/admin/devices/new" element={<DeviceFormPage />} />
              <Route path="/admin/devices/:id" element={<DeviceFormPage />} />
              <Route path="/admin/sessions" element={<AdminSessionsListPage />} />
              <Route path="/admin/sessions/new" element={<AdminSessionFormPage />} />
              <Route path="/admin/sessions/:id" element={<AdminSessionDetailPage />} />
              <Route path="/admin/sessions/:id/edit" element={<AdminSessionFormPage />} />
              <Route path="/admin/organizers" element={<OrganizersListPage />} />
              <Route path="/admin/organizers/new" element={<OrganizerFormPage />} />
              <Route path="/admin/organizers/:id/edit" element={<OrganizerFormPage />} />
              <Route path="/admin/audit-logs" element={<AdminAuditLogsPage />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['organizer']} />}>
            <Route element={<AppShell role="organizer" />}>
              <Route path="/organizer" element={<OrganizerDashboardPage />} />
              <Route path="/organizer/devices" element={<OrganizerDevicesPage />} />
              <Route
                path="/organizer/devices/:deviceId/sessions"
                element={<OrganizerDeviceSessionsPage />}
              />
              <Route
                path="/organizer/devices/:deviceId/sessions/new"
                element={<OrganizerSessionFormPage />}
              />
              <Route
                path="/organizer/devices/:deviceId/sessions/:sessionId"
                element={<OrganizerSessionDetailPage />}
              />
              <Route
                path="/organizer/devices/:deviceId/sessions/:sessionId/edit"
                element={<OrganizerSessionFormPage />}
              />
              <Route path="/organizer/audit-logs" element={<OrganizerAuditLogsPage />} />
              <Route path="/organizer/sessions" element={<Navigate to="/organizer/devices" replace />} />
              <Route path="/organizer/sessions/*" element={<Navigate to="/organizer/devices" replace />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
