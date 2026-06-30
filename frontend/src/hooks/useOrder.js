import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../services/api'
import toast from 'react-hot-toast'

export const useOrders = (query = {}) => {
  return useQuery({
    queryKey: ['orders', query],
    queryFn: async () => {
      const params = new URLSearchParams(
        Object.entries(query).filter(([, v]) => v !== undefined && v !== '')
      ).toString()
      const res = await api.get(`/orders?${params}`)
      return res.data
    },
    enabled: !!localStorage.getItem('access_token'),
  })
}

export const useOrderDetail = (id) => {
  return useQuery({
    queryKey: ['orders', id],
    queryFn: async () => {
      const res = await api.get(`/orders/${id}`)
      return res.data.data
    },
    enabled: !!id,
    refetchInterval: (data) => {
      // Auto-refresh while order is in progress
      const activeStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'delivering']
      return data?.order_status && activeStatuses.includes(data.order_status) ? 10000 : false
    },
  })
}

export const useCheckout = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (checkoutData) => {
      const res = await api.post('/orders/checkout', checkoutData)
      return res.data.data
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['cart'] })
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      toast.success('Pesanan berhasil dibuat!')
      return data
    },
    onError: (err) => {
      const msg = err.response?.data?.message || 'Checkout gagal'
      toast.error(msg)
    },
  })
}

export const useBanners = () => {
  return useQuery({
    queryKey: ['banners'],
    queryFn: async () => {
      const res = await api.get('/banners')
      return res.data.data
    },
    staleTime: 1000 * 60 * 30,
  })
}

export const useVoucherValidate = () => {
  return useMutation({
    mutationFn: async ({ code, subtotal }) => {
      const res = await api.post('/vouchers/validate', { code, subtotal })
      return res.data.data
    },
    onSuccess: () => {
      toast.success('Voucher berhasil dipakai!')
    },
    onError: (err) => {
      const msg = err.response?.data?.message || 'Voucher tidak valid'
      toast.error(msg)
    },
  })
}
