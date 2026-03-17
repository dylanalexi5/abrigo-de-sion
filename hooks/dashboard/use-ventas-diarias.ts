import { useQuery } from '@tanstack/react-query'

export function useVentasDiarias(dias: number = 30) {
  return useQuery({
    queryKey: ['dashboard', 'ventas-diarias', dias],
    queryFn: async () => {
      const res = await fetch(`/api/dashboard/ventas-diarias?dias=${dias}`)
      if (!res.ok) throw new Error('Error al cargar ventas diarias')
      const json = await res.json()
      return json.data
    },
  })
}
