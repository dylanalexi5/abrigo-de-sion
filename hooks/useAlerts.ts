'use client'

import { useQuery } from '@tanstack/react-query'

export function useAlerts() {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['system-alerts', { unread: true }],
    queryFn: async () => {
      const res = await fetch('/api/alertas?unread=true&limit=5')
      if (!res.ok) throw new Error('Error al obtener alertas')
      return res.json()
    },
    refetchInterval: 30 * 1000, // Revalidar cada 30 segundos
  })

  return {
    alerts: data?.data || [],
    unreadCount: data?.total || 0,
    isLoading,
    refetch
  }
}
