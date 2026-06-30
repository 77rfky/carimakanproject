import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../services/api'
import toast from 'react-hot-toast'
import { useAuth } from './useAuth'

export const useFavorites = () => {
  const queryClient = useQueryClient()
  const { isAuthenticated } = useAuth()

  // Get user favorites
  const { data: favorites = [], isPending } = useQuery({
    queryKey: ['favorites'],
    queryFn: async () => {
      const res = await api.get('/users/favorites')
      return res.data.data
    },
    enabled: isAuthenticated,
  })

  // Toggle favorite
  const { mutate: toggleFavorite } = useMutation({
    mutationFn: async (foodId) => {
      const res = await api.post('/users/favorites/toggle', { food_id: foodId })
      return { foodId, favorited: res.data.data.favorited, message: res.data.message }
    },
    onMutate: async (foodId) => {
      // Optimistic update
      await queryClient.cancelQueries(['favorites'])
      const previousFavorites = queryClient.getQueryData(['favorites']) || []
      
      const isFav = previousFavorites.some(f => f.food?.id === foodId)
      
      queryClient.setQueryData(['favorites'], (old = []) => {
        if (isFav) return old.filter(f => f.food?.id !== foodId)
        // If not in fav, we can't fully mock the food object, but we can try
        return [...old, { food: { id: foodId } }]
      })

      return { previousFavorites }
    },
    onError: (err, foodId, context) => {
      queryClient.setQueryData(['favorites'], context.previousFavorites)
      toast.error('Gagal mengubah favorit')
    },
    onSuccess: (data) => {
      toast.success(data.message)
      // Refetch to get full food data if added
      if (data.favorited) {
        queryClient.invalidateQueries(['favorites'])
      }
    },
  })

  const isFavorited = (foodId) => {
    return favorites.some(f => f.food?.id === foodId)
  }

  return { favorites, isPending, toggleFavorite, isFavorited }
}
