import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { formatCOP } from '@/lib/utils/format'

export interface CajaEstado {
  isOpen: boolean
  status: 'ABIERTA' | 'CERRADA' | 'CUADRADA' | 'DESCUADRADA' | 'SIN_ABRIR' | 'ERROR'
  id: string | null
  opening_balance: number | null
  opened_at: string | null
  expected_cash_balance: number | null
  totals: {
    efectivo: number
    nequi: number
    bancolombia: number
    transferencia: number
  } | null
}

export function useCajaEstado() {
  return useQuery<CajaEstado>({
    queryKey: ['caja', 'estado'],
    queryFn: async () => {
      const res = await fetch('/api/caja/estado')
      if (!res.ok) throw new Error('Error al consultar el estado de caja')
      const { data } = await res.json()
      return data
    },
    refetchInterval: 60 * 1000,
  })
}

export function useAbrirCaja() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (opening_balance: number) => {
      const res = await fetch('/api/caja/abrir', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ opening_balance }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Error al abrir la caja')
      return json.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['caja'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      toast.success('Caja abierta correctamente')
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}

export function useCerrarCaja() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: { closing_balance: number; notes?: string }) => {
      const res = await fetch('/api/caja/cerrar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Error al cerrar la caja')
      return json.data
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['caja'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      if (data.status === 'CUADRADA') {
        toast.success('Caja cerrada: el arqueo cuadró exacto')
      } else {
        const signo = data.difference > 0 ? 'sobrante' : 'faltante'
        toast.warning(`Caja cerrada con ${signo} de ${formatCOP(Math.abs(data.difference))}`, {
          description: 'Quedó registrada como DESCUADRADA para revisión.',
        })
      }
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}
