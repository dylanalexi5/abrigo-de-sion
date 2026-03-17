import { useQuery } from '@tanstack/react-query'

export function useDashboardKpis() {
  return useQuery({
    queryKey: ['dashboard', 'kpis'],
    queryFn: async () => {
      const res = await fetch('/api/dashboard/kpis')
      if (!res.ok) throw new Error('Error al cargar KPIs')
      const json = await res.json()
      return json.data
    },
    refetchInterval: 60 * 1000,
  })
}
