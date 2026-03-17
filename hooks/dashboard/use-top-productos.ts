import { useQuery } from '@tanstack/react-query'
import { useDashboardStore } from '@/stores/dashboard.store'

export function useTopProductos(tipo: 'top' | 'dormidos' = 'top') {
  const periodo = useDashboardStore((state) => state.periodoSeleccionado)
  
  return useQuery({
    queryKey: ['dashboard', 'top-productos', periodo, tipo],
    queryFn: async () => {
      const res = await fetch(`/api/dashboard/top-productos?periodo=${periodo}&tipo=${tipo}`)
      if (!res.ok) throw new Error('Error al cargar top productos')
      const json = await res.json()
      return json.data
    },
  })
}
