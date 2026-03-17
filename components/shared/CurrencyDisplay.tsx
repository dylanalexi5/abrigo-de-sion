import { formatCOP } from '@/lib/utils/format'
import { cn } from '@/lib/utils'

interface CurrencyDisplayProps {
  amount: number
  showCost?: boolean
  userCanViewCosts?: boolean
  className?: string
}

export function CurrencyDisplay({ 
  amount, 
  showCost = false, 
  userCanViewCosts = true,
  className 
}: CurrencyDisplayProps) {
  // Si es un costo y el usuario no tiene permiso, ocultar
  if (showCost && !userCanViewCosts) {
    return <span className={cn("text-muted-foreground", className)}>—</span>
  }

  return (
    <span className={cn("font-medium tabular-nums", className)}>
      {formatCOP(amount)}
    </span>
  )
}
