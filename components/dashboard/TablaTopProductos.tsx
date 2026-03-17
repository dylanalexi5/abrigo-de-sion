'use client'

import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table'
import { formatCOP } from '@/lib/utils/format'
import { cn } from '@/lib/utils'

interface TopProducto {
  variantId: string
  sku: string
  productoNombre: string
  categoria: string
  unidadesVendidas: number
  totalVendido: number
  stock: number
}

interface TablaTopProductosProps {
  data: TopProducto[]
  tipo: 'top' | 'dormidos'
  isLoading?: boolean
}

export default function TablaTopProductos({ data, tipo, isLoading = false }: TablaTopProductosProps) {
  if (isLoading) {
    return (
      <Card className="p-6 border-gray-100 shadow-sm bg-white rounded-xl">
        <Skeleton className="h-6 w-56 mb-6" />
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      </Card>
    )
  }

  const title = tipo === 'top' 
    ? "🏆 Top 5 productos más vendidos" 
    : "😴 Productos sin movimiento (+30 días)"

  return (
    <Card className="p-6 border-gray-100 shadow-sm bg-white rounded-xl h-full flex flex-col">
      <div className="mb-6">
        <h3 className="text-lg font-bold text-gray-900 font-playfair">{title}</h3>
        <p className="text-sm text-gray-500">
          {tipo === 'top' ? 'Basado en unidades vendidas este mes' : 'Productos con stock sin ventas recientes'}
        </p>
      </div>

      <div className="flex-1 overflow-auto">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-gray-50 text-[11px] uppercase tracking-wider font-bold text-gray-400">
              <TableHead className="w-[300px]">Producto</TableHead>
              <TableHead className="text-right">
                {tipo === 'top' ? 'Vendidos' : 'Stock'}
              </TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead className="text-center">Estado</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="h-32 text-center text-gray-400 italic">
                  No se encontraron productos
                </TableCell>
              </TableRow>
            ) : (
              data?.map((item) => (
                <TableRow key={item.variantId} className="border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-semibold text-gray-900 text-sm">{item.productoNombre}</span>
                      <span className="text-[10px] text-gray-400 font-mono">{item.sku} • {item.categoria}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {tipo === 'top' ? item.unidadesVendidas : item.stock}
                  </TableCell>
                  <TableCell className="text-right font-bold text-brand-primary text-sm whitespace-nowrap">
                    {formatCOP(item.totalVendido)}
                  </TableCell>
                  <TableCell className="text-center">
                    {tipo === 'dormidos' ? (
                      <Badge className="bg-orange-50 text-orange-600 border-none text-[10px] font-bold">
                        REVISAR
                      </Badge>
                    ) : (
                      <StockBadge stock={item.stock} />
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </Card>
  )
}

function StockBadge({ stock }: { stock: number }) {
  if (stock <= 0) return <Badge className="bg-red-50 text-red-600 border-none text-[10px] font-bold">AGOTADO</Badge>
  if (stock <= 5) return <Badge className="bg-yellow-50 text-yellow-600 border-none text-[10px] font-bold">BAJO</Badge>
  return <Badge className="bg-green-50 text-green-600 border-none text-[10px] font-bold">OK</Badge>
}
