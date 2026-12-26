'use client'

import { 
  type LucideIcon,
  AlertTriangle, 
  Package, 
  CreditCard, 
  Clock, 
  Check, 
  Trash2, 
  AlertCircle
} from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'
import { cn } from '@/lib/utils'

interface Alerta {
  id: string
  type: string
  title: string
  message: string
  created_at: string
}

interface PanelAlertasProps {
  alertas: Alerta[]
  onMarcarLeida: (id: string) => void
  isLoading?: boolean
}

const ALERT_CONFIG: Record<string, { icon: LucideIcon, color: string, bg: string }> = {
  STOCK_BAJO: { icon: Package, color: 'text-yellow-600', bg: 'bg-yellow-50' },
  CAJA_DESCUADRADA: { icon: CreditCard, color: 'text-red-600', bg: 'bg-red-50' },
  VENTA_CANCELADA: { icon: Trash2, color: 'text-orange-600', bg: 'bg-orange-50' },
  COMPRA_PENDIENTE: { icon: Clock, color: 'text-blue-600', bg: 'bg-blue-50' },
  PRODUCTO_DORMIDO: { icon: AlertCircle, color: 'text-gray-600', bg: 'bg-gray-50' },
  DEFAULT: { icon: AlertTriangle, color: 'text-brand-primary', bg: 'bg-brand-primary/5' }
}

export default function PanelAlertas({ alertas, onMarcarLeida, isLoading = false }: PanelAlertasProps) {
  return (
    <Card className="p-6 border-gray-100 shadow-sm bg-white rounded-xl h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold text-gray-900 font-playfair flex items-center gap-2">
            ⚠️ Alertas activas
            {alertas?.length > 0 && (
              <Badge className="bg-brand-primary text-white border-none h-5 w-5 p-0 flex items-center justify-center text-[10px]">
                {alertas.length}
              </Badge>
            )}
          </h3>
          <p className="text-sm text-gray-500">Notificaciones críticas del sistema</p>
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto pr-1">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex gap-3 h-16 bg-gray-50 rounded-lg animate-pulse" />
          ))
        ) : alertas?.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-2">
            <div className="h-12 w-12 rounded-full bg-green-50 flex items-center justify-center">
              <Check className="h-6 w-6 text-green-500" />
            </div>
            <p className="text-sm font-medium text-green-600">Sin alertas pendientes</p>
            <p className="text-xs text-gray-400">Todo el sistema está operando correctamente</p>
          </div>
        ) : (
          alertas?.map((alerta) => {
            const config = ALERT_CONFIG[alerta.type] || ALERT_CONFIG.DEFAULT
            return (
              <div 
                key={alerta.id} 
                className={cn(
                  "p-3 rounded-lg flex items-start gap-4 group transition-all border border-transparent hover:border-gray-100",
                  config.bg
                )}
              >
                <div className={cn("p-2 rounded-lg bg-white shadow-sm", config.color)}>
                  <config.icon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-gray-900 truncate uppercase tracking-tight">
                      {alerta.title}
                    </p>
                    <span className="text-[10px] text-gray-400 whitespace-nowrap">
                      {formatDistanceToNow(new Date(alerta.created_at), { addSuffix: true, locale: es })}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 line-clamp-2 mt-0.5 leading-relaxed">
                    {alerta.message}
                  </p>
                </div>
                <Button 
                  size="icon" 
                  variant="ghost" 
                  className="h-8 w-8 text-gray-400 hover:text-green-600 hover:bg-white/80 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => onMarcarLeida(alerta.id)}
                  title="Marcar como leída"
                >
                  <Check className="h-4 w-4" />
                </Button>
              </div>
            )
          })
        )}
      </div>
      
      {alertas?.length > 5 && (
        <Button variant="link" className="mt-4 text-xs text-brand-primary font-bold self-center">
          Ver todas las alertas
        </Button>
      )}
    </Card>
  )
}
