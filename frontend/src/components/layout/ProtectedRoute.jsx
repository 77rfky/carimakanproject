import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

const ProtectedRoute = ({ children, requireRole = null }) => {
  const { user, isLoadingUser, isAuthenticated } = useAuth()
  const location = useLocation()

  if (isLoadingUser) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-4 border-purple-200 border-t-purple-600 animate-spin" />
          <p className="text-text-secondary text-sm font-medium animate-pulse">Memuat...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    // Redirect to login but save the attempted URL for redirecting back later
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (requireRole && user?.role?.name !== requireRole) {
    // Role not authorized, go home
    return <Navigate to="/" replace />
  }

  return children
}

export default ProtectedRoute
