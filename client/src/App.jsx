import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';

// Public & Customer Pages
import HomePage from './pages/HomePage';
import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';
import AwardsPage from './pages/AwardsPage';
import DashboardPage from './pages/DashboardPage';
import NominatePage from './pages/NominatePage';
import MyNominationsPage from './pages/MyNominationsPage';

// Admin Pages
import AdminLayout from './components/AdminLayout';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminAwardsPage from './pages/admin/AdminAwardsPage';
import AdminNominationsPage from './pages/admin/AdminNominationsPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              borderRadius: '12px',
              background: '#0B132B',
              color: '#fff',
              fontSize: '14px',
            },
          }}
        />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/awards" element={<AwardsPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Customer Protected Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={['customer']}>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/nominate"
            element={
              <ProtectedRoute allowedRoles={['customer']}>
                <NominatePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-nominations"
            element={
              <ProtectedRoute allowedRoles={['customer']}>
                <MyNominationsPage />
              </ProtectedRoute>
            }
          />

          {/* Admin Protected Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboardPage />} />
            <Route path="awards" element={<AdminAwardsPage />} />
            <Route path="nominations" element={<AdminNominationsPage />} />
            <Route path="users" element={<AdminUsersPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
