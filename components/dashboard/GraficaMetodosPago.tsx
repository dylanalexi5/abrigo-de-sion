'use client'

import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { formatCOP } from '@/lib/utils/format'

const COLORS_METODOS = {
  EFECTIVO:      '#16A34A',
  NEQUI:         '#7B3F00',
  BANCOLOMBIA:   '#C8A96E',
  TRANSFERENCIA: '#4A90D9',
  MIXTO:         '#9B59B6'
}

interface GraficaMetodosPagoProps {
  data: { metodo: string, total: number, porcentaje: number }[]
  isLoading?: boolean
}

export default function GraficaMetodosPago({ data, isLoading = false }: GraficaMetodosPagoProps) {
  if (isLoading) {
    return (
      <Card className="p-6 h-[400px] border-gray-100 shadow-sm">
        <Skeleton className="h-6 w-48 mb-6" />
        <Skeleton className="h-full w-full" />
      </Card>
    )
  }

  return (
    <Card className="p-6 border-gray-100 shadow-sm bg-white rounded-xl h-full flex flex-col">
      <div className="mb-6">
        <h3 className="text-lg font-bold text-gray-900 font-playfair">Métodos de pago</h3>
        <p className="text-sm text-gray-500">Volumen por canal</p>
      </div>

      <div className="flex-1 min-h-[250px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            layout="vertical"
            data={data}
            margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#F3F4F6" />
            <XAxis type="number" hide />
            <YAxis 
              type="category" 
              dataKey="metodo" 
              axisLine={false} 
              tickLine={false}
              tick={{ fontSize: 10, fontWeight: 700, fill: '#4B5563' }}
            />
            <Tooltip 
              cursor={{ fill: 'transparent' }}
              formatter={(value: any) => [formatCOP(typeof value === 'number' ? value : 0), 'Monto']}
              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
            />
            <Bar dataKey="total" radius={[0, 4, 4, 0]} barSize={20}>
              {data.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={COLORS_METODOS[entry.metodo as keyof typeof COLORS_METODOS] || '#9CA3AF'} 
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
