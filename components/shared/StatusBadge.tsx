import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

type StatusType = 'sale' | 'purchase' | 'cash' | 'stock'

interface StatusBadgeProps {
  status: string
  type: StatusType
  className?: string
}

export function StatusBadge({ status, type, className }: StatusBadgeProps) {
  const getStyles = () => {
    // VENTA
    if (type === 'sale') {
      switch (status) {
        case 'COMPLETADA': return 'bg-green-100 text-green-700 border-green-200'
        case 'PENDIENTE': return 'bg-amber-100 text-amber-700 border-amber-200'
        case 'CANCELADA': return 'bg-red-100 text-red-700 border-red-200'
        case 'DEVUELTA': return 'bg-orange-100 text-orange-700 border-orange-200'
      }
    }
    // COMPRA
    if (type === 'purchase') {
      switch (status) {
        case 'PAGADO': return 'bg-green-100 text-green-700 border-green-200'
        case 'PENDIENTE': return 'bg-amber-100 text-amber-700 border-amber-200'
        case 'PARCIAL': return 'bg-orange-100 text-orange-700 border-orange-200'
      }
    }
    // CAJA
    if (type === 'cash') {
      switch (status) {
        case 'ABIERTA': return 'bg-green-100 text-green-700 border-green-200'
        case 'CERRADA': return 'bg-gray-100 text-gray-700 border-gray-200'
        case 'CUADRADA': return 'bg-blue-100 text-blue-700 border-blue-200'
        case 'DESCUADRADA': return 'bg-red-100 text-red-700 border-red-200'
      }
    }
    // STOCK
    if (type === 'stock') {
      switch (status) {
        case 'VENTA': return 'bg-red-50 text-red-600 border-red-100'
        case 'COMPRA': return 'bg-green-50 text-green-600 border-green-100'
        case 'AJUSTE': return 'bg-amber-50 text-amber-600 border-amber-100'
        case 'DEVOLUCION': return 'bg-orange-50 text-orange-600 border-orange-100'
        case 'DANO': return 'bg-red-100 text-red-800 border-red-200'
      }
    }
    return 'bg-gray-100 text-gray-700 border-gray-200'
  }

  return (
    <Badge 
      variant="outline" 
      className={cn("capitalize px-2 py-0.5 font-medium border shadow-none", getStyles(), className)}
    >
      {status.toLowerCase().replace('_', ' ')}
    </Badge>
  )
}
