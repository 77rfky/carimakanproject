import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

// ─── Spinner saat loading auth ────────────────────────────────────────────────
const PageSpinner = () => (
  <div style={{
    minHeight: '100vh', display: 'flex', alignItems: 'center',
    justifyContent: 'center', background: '#f9fafb',
  }}>
    <div style={{
      width: 40, height: 40, borderRadius: '50%',
      border: '4px solid #e5e7eb', borderTopColor: '#8b5cf6',
      animation: 'spin 0.8s linear infinite',
    }} />
    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
  </div>
)

/**
 * ProtectedRoute — hanya mengizinkan pengguna yang sudah login
 * Redirect ke /login jika belum login
 */
export const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoadingUser } = useAuth()
  const location = useLocation()

  if (isLoadingUser) return <PageSpinner />
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />
  return children
}

/**
 * RoleRoute — guard berdasarkan role
 * @param {string[]} allowedRoles - array role yang diizinkan, e.g. ['admin']
 * @param {string}   redirectTo   - ke mana redirect kalau akses ditolak
 */
export const RoleRoute = ({ children, allowedRoles, redirectTo = '/' }) => {
  const { isAuthenticated, userRole, isLoadingUser } = useAuth()
  const location = useLocation()

  if (isLoadingUser) return <PageSpinner />
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />
  if (!allowedRoles.includes(userRole)) return <Navigate to={redirectTo} replace />
  return children
}

/**
 * GuestRoute — redirect jika sudah login (untuk halaman /login dan /register)
 */
export const GuestRoute = ({ children }) => {
  const { isAuthenticated, isAdmin, isOwner, isLoadingUser } = useAuth()

  if (isLoadingUser) return <PageSpinner />
  if (isAuthenticated) {
    if (isAdmin)  return <Navigate to="/admin/dashboard" replace />
    if (isOwner)  return <Navigate to="/resto/dashboard" replace />
    return <Navigate to="/" replace />
  }
  return children
}

export default ProtectedRoute
