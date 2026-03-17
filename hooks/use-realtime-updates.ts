'use client'

import { useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import * as React from 'react'
import { AlertCircle, Package, TrendingUp } from 'lucide-react'
import type { RealtimePostgresInsertPayload } from '@supabase/supabase-js'

export function useRealtimeAlerts() {
  const supabase = createClient()
  const queryClient = useQueryClient()

  useEffect(() => {
    const channel = supabase.channel('realtime-system-alerts')
      .on('postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'system_alerts' }, 
        (payload: RealtimePostgresInsertPayload<any>) => {
          const newAlert = payload.new as any
          
          // 1. Invalidar queries para refrescar UI
          queryClient.invalidateQueries({ queryKey: ['dashboard', 'alertas'] })
          queryClient.invalidateQueries({ queryKey: ['dashboard', 'kpis'] })

          // 2. Mostrar Toast según tipo
          const type = newAlert.type
          const title = newAlert.title
          const message = newAlert.message

          if (type === 'STOCK_BAJO') {
            toast.warning(title, {
              description: message,
              icon: React.createElement(Package, { className: "h-4 w-4 text-orange-500" }),
              duration: 10000,
            })
          } else if (type === 'CAJA_DESCUADRADA') {
            toast.error(title, {
              description: message,
              icon: React.createElement(AlertCircle, { className: "h-4 w-4 text-red-500" }),
              duration: Infinity,
            })
          } else {
            toast.info(title)
          }
        }
      )
      .on('postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'sales' },
        (payload: RealtimePostgresInsertPayload<any>) => {
           // Notificar nueva venta
           queryClient.invalidateQueries({ queryKey: ['dashboard', 'kpis'] })
           queryClient.invalidateQueries({ queryKey: ['dashboard', 'ventas-diarias'] })
           
           toast.success('¡Nueva Venta!', {
             description: `Se registró una venta por ${new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP' }).format((payload.new as any).total_amount)}`,
             icon: React.createElement(TrendingUp, { className: "h-4 w-4 text-green-500" })
           })
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [supabase, queryClient])
}
