'use client'

import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { formatCOP } from '@/lib/utils/format'

interface GraficaVentasDiariasProps {
  data: { fecha: string, total: number, transacciones: number }[]
  isLoading?: boolean
}

export default function GraficaVentasDiarias({ data, isLoading = false }: GraficaVentasDiariasProps) {
  if (isLoading) {
    return (
      <Card className="p-6 h-[400px] border-gray-100 shadow-sm">
        <Skeleton className="h-6 w-48 mb-6" />
        <Skeleton className="h-[280px] w-full" />
      </Card>
    )
  }

  // Formatear eje X (15 Mar)
  const formatXAxis = (tick: unknown) => {
    if (typeof tick !== 'string') return String(tick)
    const parts = tick.split('-')
    if (parts.length < 3) return tick
    const [year, month, day] = parts
    const date = new Date(Number(year), Number(month) - 1, Number(day))
    return date.toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })
  }

  // Formatear eje Y ($1M)
  const formatYAxis = (value: unknown) => {
    if (typeof value !== 'number') return String(value)
    if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`
    if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`
    return `$${value}`
  }

  return (
    <Card className="p-6 border-gray-100 shadow-sm bg-white rounded-xl h-full">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="text-lg font-bold text-gray-900 font-playfair">Ventas de los últimos 30 días</h3>
          <p className="text-sm text-gray-500">Tendencia de ingresos diarios</p>
        </div>
      </div>

      <div className="h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#7B3F00" stopOpacity={0.1}/>
                <stop offset="95%" stopColor="#7B3F00" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
            <XAxis 
              dataKey="fecha" 
              axisLine={false}
              tickLine={false}
              tickFormatter={formatXAxis}
              tick={{ fontSize: 11, fill: '#9CA3AF' }}
              minTickGap={30}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tickFormatter={formatYAxis}
              tick={{ fontSize: 11, fill: '#9CA3AF' }}
            />
            <Tooltip
              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
              itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
              formatter={(value) => [formatCOP(typeof value === 'number' ? value : 0), 'Total']}
              labelFormatter={formatXAxis}
            />
            <Area
              type="monotone"
              dataKey="total"
              stroke="#7B3F00"
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorTotal)" 
              animationDuration={1500}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
