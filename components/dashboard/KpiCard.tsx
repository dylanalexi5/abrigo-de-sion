'use client'

import { LucideIcon, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

interface KpiCardProps {
  titulo: string
  valor: string
  subtitulo?: string
  cambio?: number
  icono: LucideIcon
  colorIcono?: string
  isLoading?: boolean
}

export default function KpiCard({
  titulo,
  valor,
  subtitulo,
  cambio,
  icono: Icono,
  colorIcono = 'text-brand-primary',
  isLoading = false
}: KpiCardProps) {
  if (isLoading) {
    return (
      <Card className="p-6 border-gray-100 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-10 w-10 rounded-full" />
        </div>
        <Skeleton className="h-8 w-32 mb-2" />
        <Skeleton className="h-4 w-20" />
      </Card>
    )
  }

  const isPositive = cambio ? cambio > 0 : false

  return (
    <Card className="group p-6 border-gray-100 shadow-sm hover:shadow-md transition-shadow bg-white rounded-xl">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500 mb-1">{titulo}</p>
          <h3 className="text-2xl font-bold text-gray-900 tracking-tight">{valor}</h3>
          
          {subtitulo && (
            <p className="text-xs text-gray-400 mt-1">{subtitulo}</p>
          )}

          {cambio !== undefined && (
            <div className="mt-4">
              <Badge 
                variant="outline" 
                className={cn(
                  "px-2 py-0.5 border-none font-medium text-xs",
                  isPositive 
                    ? "bg-green-50 text-green-700" 
                    : "bg-red-50 text-red-700"
                )}
              >
                {isPositive ? (
                  <ArrowUpRight className="h-3 w-3 mr-1" />
                ) : (
                  <ArrowDownRight className="h-3 w-3 mr-1" />
                )}
                {Math.abs(cambio).toFixed(1)}%
              </Badge>
              <span className="text-[10px] text-gray-400 ml-2">vs mes anterior</span>
            </div>
          )}
        </div>

        <div className={cn(
          "h-12 w-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110",
          colorIcono.replace('text-', 'bg-').replace('-600', '-50') || "bg-brand-primary/10"
        )}>
          <Icono className={cn("h-6 w-6", colorIcono)} />
        </div>
      </div>
    </Card>
  )
}
