import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

export function useAlertas() {
  return useQuery({
    queryKey: ['dashboard', 'alertas'],
    queryFn: async () => {
      const res = await fetch('/api/dashboard/alertas')
      if (!res.ok) throw new Error('Error al cargar alertas')
      const json = await res.json()
      return json.data
    },
    refetchInterval: 30 * 1000,
  })
}

export function useMarcarAlertaLeida() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch('/api/dashboard/alertas', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      })
      if (!res.ok) throw new Error('Error al marcar alerta')
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'alertas'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'kpis'] })
    },
    onError: (error) => {
      toast.error('No se pudo marcar la alerta como leída')
      console.error(error)
    },
  })
}
