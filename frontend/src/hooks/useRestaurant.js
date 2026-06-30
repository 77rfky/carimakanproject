import { useQuery } from '@tanstack/react-query'
import api from '../services/api'

export const useRestaurants = (query = {}) => {
  return useQuery({
    queryKey: ['restaurants', query],
    queryFn: async () => {
      const params = new URLSearchParams(
        Object.entries(query).filter(([, v]) => v !== undefined && v !== '')
      ).toString()
      const res = await api.get(`/restaurants?${params}`)
      return res.data
    },
    staleTime: 1000 * 60 * 5,
    keepPreviousData: true,
  })
}

export const useRestaurantDetail = (id) => {
  return useQuery({
    queryKey: ['restaurants', id],
    queryFn: async () => {
      const res = await api.get(`/restaurants/${id}`)
      return res.data.data
    },
    enabled: !!id,
  })
}

export const useNearbyRestaurants = ({ lat, lng, radius = 10 }) => {
  return useQuery({
    queryKey: ['restaurants', 'nearby', lat, lng, radius],
    queryFn: async () => {
      const res = await api.get(`/restaurants/nearby?lat=${lat}&lng=${lng}&radius=${radius}`)
      return res.data.data
    },
    enabled: !!lat && !!lng,
    staleTime: 1000 * 60 * 5,
  })
}
