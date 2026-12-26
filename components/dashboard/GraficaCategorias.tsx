'use client'

import { 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { formatCOP } from '@/lib/utils/format'

const COLORS = {
  RUANA:    '#7B3F00',
  CHAQUETA: '#C8A96E',
  BUFANDA:  '#2C5F2E',
  COBIJA:   '#4A90D9',
  OTRO:     '#9B59B6'
}

interface VentaCategoria {
  categoria: string
  total: number
  porcentaje: number
}

interface GraficaCategoriasProps {
  data: VentaCategoria[]
  isLoading?: boolean
}

export default function GraficaCategorias({ data, isLoading = false }: GraficaCategoriasProps) {
  if (isLoading) {
    return (
      <Card className="p-6 h-[400px] border-gray-100 shadow-sm">
        <Skeleton className="h-6 w-48 mb-6" />
        <Skeleton className="h-full w-full rounded-full" />
      </Card>
    )
  }

  if (!data || data.length === 0) {
    return (
      <Card className="p-6 h-full border-gray-100 shadow-sm flex flex-col items-center justify-center">
        <p className="text-gray-500 italic">Sin ventas en este período</p>
      </Card>
    )
  }

  return (
    <Card className="p-6 border-gray-100 shadow-sm bg-white rounded-xl h-full flex flex-col">
      <div className="mb-6 text-center lg:text-left">
        <h3 className="text-lg font-bold text-gray-900 font-playfair">Ventas por categoría</h3>
        <p className="text-sm text-gray-500">Distribución este mes</p>
      </div>

      <div className="flex-1 min-h-[250px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="total"
              nameKey="categoria"
            >
              {data.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={COLORS[entry.categoria as keyof typeof COLORS] || '#E5E7EB'} 
                />
              ))}
            </Pie>
            <Tooltip 
              formatter={(value) => [formatCOP(typeof value === 'number' ? value : 0), '']}
              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
            />
            <Legend 
              verticalAlign="bottom" 
              height={36} 
              formatter={(value, entry) => (
                <span className="text-xs font-medium text-gray-600">
                  {/* En un Pie, el payload de cada leyenda es la fila de datos */}
                  {value} ({(entry.payload as VentaCategoria).porcentaje.toFixed(1)}%)
                </span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
