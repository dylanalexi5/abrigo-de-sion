'use client'

import { DataTable, type Column } from '@/components/shared/DataTable'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatCOP } from '@/lib/utils'
import { ProductWithVariants } from '@/types/products'
import { Edit, Eye, Package } from 'lucide-react'
import Image from 'next/image'

interface ProductTableProps {
  products: ProductWithVariants[]
  onEdit: (id: string) => void
  onView: (id: string) => void
  onToggleActive: (id: string, active: boolean) => void
}

export function ProductTable({ products, onEdit, onView }: ProductTableProps) {
  const columns: Column<ProductWithVariants>[] = [
    {
      header: 'Producto',
      accessorKey: 'name',
      cell: (product: ProductWithVariants) => {
        const mainImage = product.images?.[0]
        return (
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded border bg-muted flex items-center justify-center overflow-hidden flex-shrink-0">
              {mainImage ? (
                <Image src={mainImage} alt={product.name} width={40} height={40} className="object-cover" />
              ) : (
                <Package className="h-5 w-5 text-muted-foreground/40" />
              )}
            </div>
            <div className="flex flex-col">
              <span className="font-medium text-[#7B3F00]">{product.name}</span>
              <span className="text-xs text-muted-foreground">{product.slug}</span>
            </div>
          </div>
        )
      }
    },
    {
      header: 'Categoría',
      accessorKey: 'category',
      cell: (product: ProductWithVariants) => <Badge variant="outline">{product.category}</Badge>
    },
    {
      header: 'Variantes',
      cell: (product: ProductWithVariants) => product.variants.length
    },
    {
      header: 'Stock Total',
      cell: (product: ProductWithVariants) => {
        const totalStock = product.variants.reduce((acc, v) => acc + v.stock, 0)
        return <span className={totalStock === 0 ? 'text-red-500 font-bold' : ''}>{totalStock}</span>
      }
    },
    {
      header: 'Precio Min',
      cell: (product: ProductWithVariants) => formatCOP(Math.min(...product.variants.map((v) => v.sale_price)))
    },
    {
      header: 'Estado',
      accessorKey: 'is_active',
      cell: (product: ProductWithVariants) => (
        <Badge className={product.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}>
          {product.is_active ? 'Activo' : 'Inactivo'}
        </Badge>
      )
    },
    {
      header: 'Acciones',
      id: 'actions',
      cell: (product: ProductWithVariants) => (
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => onView(product.id)}>
            <Eye className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => onEdit(product.id)}>
            <Edit className="h-4 w-4" />
          </Button>
        </div>
      )
    }
  ]

  return <DataTable columns={columns} data={products} />
}
