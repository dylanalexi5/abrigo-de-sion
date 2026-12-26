import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type { StockMovementWithRelations } from '@/types/products'

// Filtros que acepta GET /api/inventario/movimientos
export interface MovimientosFilters {
  variantId?: string
  type?: string
  from?: string
  to?: string
  page?: number
  limit?: number
}

export interface MovimientosResponse {
  data: StockMovementWithRelations[]
  total: number
  page: number
  totalPages: number
}

export function useAjustarStock() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: { variant_id: string; quantity_change: number; reason: string }) => {
      const res = await fetch('/api/inventario/ajuste', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Error al ajustar stock')
      }
      return res.json()
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['productos'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] }) // Para KPIs
      const action = res.data.movement.quantity_change > 0 ? 'aumentado' : 'disminuido'
      toast.success(`Stock ${action} exitosamente`)
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}

export function useMovimientos(filters?: MovimientosFilters) {
  return useQuery<MovimientosResponse>({
    queryKey: ['movimientos', filters],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined) params.append(key, String(value))
        })
      }
      const res = await fetch(`/api/inventario/movimientos?${params.toString()}`)
      if (!res.ok) throw new Error('Error al cargar movimientos')
      return res.json()
    },
  })
}
