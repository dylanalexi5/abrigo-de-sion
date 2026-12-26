'use client'

import React from 'react'
import { Badge } from '@/components/ui/badge'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { ArrowUpRight, ArrowDownLeft, ShieldAlert, ShoppingBag, RotateCcw, type LucideIcon } from 'lucide-react'
import { DataTable, type Column } from '@/components/shared/DataTable'
import type { StockMovementWithRelations } from '@/types/products'

type Movimiento = StockMovementWithRelations

interface TypeConfig {
  label: string
  icon?: LucideIcon
  className: string
}

const TYPE_CONFIG: Record<string, TypeConfig> = {
  VENTA: { label: 'Venta', icon: ArrowUpRight, className: 'bg-red-50 text-red-700' },
  COMPRA: { label: 'Ingreso', icon: ArrowDownLeft, className: 'bg-green-50 text-green-700' },
  DEVOLUCION: { label: 'Devolución', icon: RotateCcw, className: 'bg-blue-50 text-blue-700' },
  AJUSTE_MANUAL: { label: 'Ajuste', icon: ShieldAlert, className: 'bg-orange-50 text-orange-700' },
  ANULACION_VENTA: { label: 'Anulación', icon: ShoppingBag, className: 'bg-purple-50 text-purple-700' },
}

export function MovimientosTable({ movements }: { movements: Movimiento[] }) {
  const columns: Column<Movimiento>[] = [
    {
      header: 'Fecha',
      accessorKey: 'created_at',
      cell: (m: Movimiento) => format(new Date(m.created_at), "d MMM, h:mm b", { locale: es })
    },
    {
      header: 'Tipo',
      accessorKey: 'type',
      cell: (m: Movimiento) => {
        const config: TypeConfig = TYPE_CONFIG[m.type] || { label: m.type, className: 'bg-muted' }
        const Icon = config.icon
        return (
          <Badge className={`flex items-center gap-1 font-medium ${config.className}`}>
            {Icon && <Icon className="h-3 w-3" />}
            {config.label}
          </Badge>
        )
      }
    },
    {
      header: 'Producto',
      cell: (m: Movimiento) => {
        return (
          <div className="flex flex-col">
            <span className="font-medium text-[#7B3F00]">{m.variant.product.name}</span>
            <span className="text-[10px] text-muted-foreground">{m.variant.color} / {m.variant.size}</span>
          </div>
        )
      }
    },
    {
      header: 'Cantidad',
      accessorKey: 'quantity_change',
      cell: (m: Movimiento) => (
        <span className={`font-bold ${m.quantity_change > 0 ? 'text-green-600' : 'text-red-600'}`}>
          {m.quantity_change > 0 ? '+' : ''}{m.quantity_change}
        </span>
      )
    },
    {
      header: 'Saldo',
      accessorKey: 'quantity_after',
      cell: (m: Movimiento) => <span className="font-medium">{m.quantity_after}</span>
    },
    {
      header: 'Motivo / Ref',
      accessorKey: 'reason',
      cell: (m: Movimiento) => <span className="text-xs text-muted-foreground truncate max-w-[150px]">{m.reason}</span>
    },
    {
      header: 'Usuario',
      cell: (m: Movimiento) => m.user?.name || 'Sistema'
    }
  ]

  return <DataTable columns={columns} data={movements} />
}
