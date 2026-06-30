import { useQuery } from '@tanstack/react-query'
import api from '../services/api'

export const useFoods = (query = {}) => {
  return useQuery({
    queryKey: ['foods', query],
    queryFn: async () => {
      const params = new URLSearchParams(
        Object.entries(query).filter(([, v]) => v !== undefined && v !== '')
      ).toString()
      const res = await api.get(`/foods?${params}`)
      return res.data
    },
    staleTime: 1000 * 60 * 3,
    placeholderData: (prev) => prev,
  })
}

export const useFoodDetail = (id) => {
  return useQuery({
    queryKey: ['foods', id],
    queryFn: async () => {
      const res = await api.get(`/foods/${id}`)
      return res.data.data
    },
    enabled: !!id,
  })
}

export const usePopularFoods = (limit = 8) => {
  return useQuery({
    queryKey: ['foods', 'popular', limit],
    queryFn: async () => {
      const res = await api.get(`/foods/popular?limit=${limit}`)
      return res.data.data
    },
    staleTime: 1000 * 60 * 10,
  })
}

export const useFlashSales = () => {
  return useQuery({
    queryKey: ['flash-sales'],
    queryFn: async () => {
      const res = await api.get('/flash-sales')
      return res.data.data
    },
    staleTime: 1000 * 30,
    refetchInterval: 1000 * 30, // Refresh every 30 seconds for countdown accuracy
  })
}

export const useCategories = () => {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await api.get('/categories')
      return res.data.data
    },
    staleTime: 1000 * 60 * 60, // 1 hour
  })
}
