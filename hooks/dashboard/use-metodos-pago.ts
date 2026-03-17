import { useQuery } from '@tanstack/react-query'
import { useDashboardStore } from '@/stores/dashboard.store'

export function useMetodosPago() {
  const periodo = useDashboardStore((state) => state.periodoSeleccionado)
  
  return useQuery({
    queryKey: ['dashboard', 'metodos-pago', periodo],
    queryFn: async () => {
      const res = await fetch(`/api/dashboard/metodos-pago?periodo=${periodo}`)
      if (!res.ok) throw new Error('Error al cargar métodos de pago')
      const json = await res.json()
      return json.data
    },
  })
}
