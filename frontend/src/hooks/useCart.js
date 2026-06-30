import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../services/api'
import toast from 'react-hot-toast'

export const useCart = () => {
  const queryClient = useQueryClient()

  const { data: cartData, isPending } = useQuery({
    queryKey: ['cart'],
    queryFn: async () => {
      const res = await api.get('/cart')
      return res.data.data
    },
    enabled: !!localStorage.getItem('access_token'),
  })

  const clearCartMutation = useMutation({
    mutationFn: async () => {
      const res = await api.delete('/cart')
      return res.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
  })

  const addToCartMutation = useMutation({
    mutationFn: async ({ food_id, quantity = 1, notes = '' }) => {
      const res = await api.post('/cart/items', { food_id, quantity, notes })
      return res.data.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] })
      toast.success('Ditambahkan ke keranjang!')
    },
    onError: (err, variables) => {
      const msg = err.response?.data?.message || 'Gagal menambahkan ke keranjang'
      const code = err.response?.data?.error_code
      
      if (code === 'ERR_DIFFERENT_RESTAURANT') {
        if (window.confirm(msg + '\n\nKlik OK untuk mengosongkan keranjang dan mengganti restoran.')) {
          clearCartMutation.mutate(undefined, {
            onSuccess: () => {
              addToCartMutation.mutate(variables)
            }
          })
        }
      } else {
        toast.error(msg)
      }
    },
  })

  const updateItemMutation = useMutation({
    mutationFn: async ({ itemId, quantity, notes }) => {
      const res = await api.put(`/cart/items/${itemId}`, { quantity, notes })
      return res.data.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
  })

  const removeItemMutation = useMutation({
    mutationFn: async (itemId) => {
      const res = await api.delete(`/cart/items/${itemId}`)
      return res.data.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] })
      toast.success('Item dihapus dari keranjang')
    },
  })

  return {
    cart: cartData?.cart,
    subtotal: cartData?.subtotal || 0,
    totalItems: cartData?.totalItems || 0,
    isPending,
    addToCart: addToCartMutation.mutate,
    isAddingToCart: addToCartMutation.isPending,
    updateItem: updateItemMutation.mutate,
    removeItem: removeItemMutation.mutate,
    clearCart: clearCartMutation.mutate,
  }
}
