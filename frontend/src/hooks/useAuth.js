import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../services/api'
import { useNavigate } from 'react-router-dom'

export const useAuth = () => {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  // Fetch current user
  const { data: user, isPending: isLoadingUser, error: userError } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      if (!localStorage.getItem('access_token')) return null
      const res = await api.get('/auth/me')
      return res.data.data
    },
    retry: false,
    staleTime: 1000 * 60 * 15, // 15 mins
  })

  // ─── Role helpers ───────────────────────────────────────────────────────────
  const userRole = user?.role?.name || user?.role || null

  const isAdmin = userRole === 'admin'
  const isOwner = userRole === 'owner'
  const isUser  = userRole === 'user'
  const isGuest = !user

  // ─── Login mutation ─────────────────────────────────────────────────────────
  const loginMutation = useMutation({
    mutationFn: async (credentials) => {
      const res = await api.post('/auth/login', credentials)
      return res.data.data
    },
    onSuccess: (data) => {
      localStorage.setItem('access_token', data.accessToken)
      localStorage.setItem('refresh_token', data.refreshToken)
      queryClient.setQueryData(['auth', 'me'], data.user)

      // ── Redirect berdasarkan role setelah login ──
      const role = data.user?.role?.name || data.user?.role
      if (role === 'admin') {
        navigate('/admin/dashboard')
      } else if (role === 'owner') {
        navigate('/resto/dashboard')
      } else {
        navigate('/')
      }
    },
  })

  // ─── Register mutation ──────────────────────────────────────────────────────
  const registerMutation = useMutation({
    mutationFn: async (userData) => {
      const res = await api.post('/auth/register', userData)
      return res.data
    },
  })

  // ─── Logout mutation ────────────────────────────────────────────────────────
  const logoutMutation = useMutation({
    mutationFn: async () => {
      const refreshToken = localStorage.getItem('refresh_token')
      if (refreshToken) {
        await api.post('/auth/logout', { refresh_token: refreshToken })
      }
    },
    onSettled: () => {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      queryClient.setQueryData(['auth', 'me'], null)
      navigate('/login')
    },
  })

  return {
    user,
    userRole,
    isAdmin,
    isOwner,
    isUser,
    isGuest,
    isLoadingUser,
    isAuthenticated: !!user,
    userError,
    login: loginMutation.mutate,
    isLoggingIn: loginMutation.isPending,
    loginError: loginMutation.error,
    register: registerMutation.mutate,
    isRegistering: registerMutation.isPending,
    registerError: registerMutation.error,
    logout: logoutMutation.mutate,
    isLoggingOut: logoutMutation.isPending,
  }
}
