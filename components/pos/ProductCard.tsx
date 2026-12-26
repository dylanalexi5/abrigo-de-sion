'use client'

import Image from 'next/image'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { usePosStore } from '@/stores/pos.store'
import { formatCOP } from '@/lib/utils/format'
import { Plus, Package } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { PosProduct } from '@/hooks/pos/use-pos-products'

interface ProductCardProps {
  variant: PosProduct
}

export default function ProductCard({ variant }: ProductCardProps) {
  const addItem = usePosStore((state) => state.addItem)
  const isOutOfStock = variant.stock <= 0

  const handleAdd = () => {
    if (isOutOfStock) return
    addItem({
      variantId: variant.id,
      name: variant.product.name,
      sku: variant.sku,
      size: variant.size,
      color: variant.color,
      price: variant.sale_price,
      quantity: 1,
      stock: variant.stock,
      image: variant.product.images?.[0]
    })
  }

  return (
    <div className={cn(
      "group relative flex flex-col bg-white rounded-2xl border border-slate-200 overflow-hidden transition-all hover:shadow-xl hover:shadow-slate-200/50 hover:border-primary/20",
      isOutOfStock && "opacity-60"
    )}>
      {/* Image */}
      <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
        {variant.product.images?.[0] ? (
          <Image
            src={variant.product.images[0]}
            alt={variant.product.name}
            fill
            className="object-cover transition-transform group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-slate-300">
            <Package className="w-12 h-12" />
          </div>
        )}
        
        <div className="absolute top-2 right-2 flex flex-col gap-1 items-end">
          <Badge variant="secondary" className="bg-white/90 backdrop-blur-sm shadow-sm text-[10px] font-bold">
            {variant.product.category}
          </Badge>
          <Badge 
            variant={variant.stock <= 5 ? "destructive" : "secondary"} 
            className="bg-white/90 backdrop-blur-sm shadow-sm text-[10px] items-center gap-1"
          >
            {variant.stock} disponibles
          </Badge>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-bold text-slate-800 leading-tight mb-1 group-hover:text-primary transition-colors">
          {variant.product.name}
        </h3>
        <p className="text-[10px] text-slate-400 font-mono mb-3 uppercase tracking-wider">
          {variant.sku} • {variant.size} • {variant.color}
        </p>

        <div className="mt-auto flex items-center justify-between">
          <span className="text-lg font-black text-slate-900">
            {formatCOP(variant.sale_price)}
          </span>
          <Button
            size="sm"
            onClick={handleAdd}
            disabled={isOutOfStock}
            className="h-8 w-8 p-0 rounded-full shadow-lg shadow-primary/20 hover:scale-110 active:scale-95 transition-all"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
