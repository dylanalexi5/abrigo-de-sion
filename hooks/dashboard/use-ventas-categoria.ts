import { useQuery } from '@tanstack/react-query'
import { useDashboardStore } from '@/stores/dashboard.store'

export function useVentasCategoria() {
  const periodo = useDashboardStore((state) => state.periodoSeleccionado)
  
  return useQuery({
    queryKey: ['dashboard', 'ventas-categoria', periodo],
    queryFn: async () => {
      const res = await fetch(`/api/dashboard/ventas-categoria?periodo=${periodo}`)
      if (!res.ok) throw new Error('Error al cargar ventas por categoría')
      const json = await res.json()
      return json.data
    },
  })
}
