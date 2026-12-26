'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { ShoppingBag, ArrowRight } from 'lucide-react'
import { formatCOP } from '@/lib/utils/format'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'
import { cn } from '@/lib/utils'
import type { RealtimePostgresInsertPayload } from '@supabase/supabase-js'

// Columnas de la tabla `sales` que usa el ticker (vía Supabase, no Prisma)
interface UltimaVenta {
  total_amount: number
  created_at: string
}

export default function TickerUltimaVenta() {
  const [ultimaVenta, setUltimaVenta] = useState<UltimaVenta | null>(null)
  const [show, setShow] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    // 1. Obtener última venta inicial
    const fetchLastSale = async () => {
      const { data } = await supabase
        .from('sales')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(1)
        .single()
      
      if (data) {
        setUltimaVenta(data)
        setShow(true)
      }
    }

    fetchLastSale()

    // 2. Suscribirse a cambios en tiempo real
    const channel = supabase.channel('dashboard-sales')
      .on('postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'sales' }, 
        (payload: RealtimePostgresInsertPayload<UltimaVenta>) => {
          setUltimaVenta(payload.new)
          // Animación de refresco
          setShow(false)
          setTimeout(() => setShow(true), 100)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [supabase])

  if (!ultimaVenta) {
    return (
      <div className="bg-white border-t border-gray-100 h-10 flex items-center px-4 md:px-6">
        <p className="text-[10px] text-gray-400 font-medium tracking-wide uppercase">
          Sin ventas registradas hoy
        </p>
      </div>
    )
  }

  return (
    <div className="bg-white border-t border-gray-100 h-12 flex items-center justify-between px-4 md:px-6 overflow-hidden">
      <div className={cn(
        "flex items-center gap-2 transition-all duration-500",
        show ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      )}>
        <div className="bg-brand-primary/10 p-1 rounded">
          <ShoppingBag className="h-3 w-3 text-brand-primary" />
        </div>
        <p className="text-xs font-medium text-gray-600">
          <span className="font-bold text-gray-900">Última venta:</span>{' '}
          {formatCOP(ultimaVenta.total_amount)}{' '}
          <span className="text-gray-300 mx-1">|</span>{' '}
          <span className="text-gray-400 font-normal">
            hace {formatDistanceToNow(new Date(ultimaVenta.created_at), { locale: es })}
          </span>
        </p>
      </div>

      <div className="hidden sm:flex items-center gap-1 text-[10px] font-bold text-brand-primary uppercase tracking-widest group cursor-pointer hover:bg-brand-primary/5 px-2 py-1 rounded transition-colors">
        Ver transacciones
        <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
      </div>
    </div>
  )
}
