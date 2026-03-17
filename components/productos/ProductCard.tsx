'use client'

import Image from 'next/image'
import { Package, Edit, Eye } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ProductWithVariants } from '@/types/products'
import { formatCOP } from '@/lib/utils'

interface ProductCardProps {
  product: ProductWithVariants
  onEdit?: (id: string) => void
  onView?: (id: string) => void
}

const CATEGORY_COLORS: Record<string, string> = {
  RUANA: '#7B3F00',
  CHAQUETA: '#C8A96E',
  BUFANDA: '#2C5F2E',
  COBIJA: '#4A90D9',
  OTRO: '#9B59B6',
}

export function ProductCard({ product, onEdit, onView }: ProductCardProps) {
  const mainImage = product.images?.[0]
  const activeVariants = product.variants.filter(v => v.is_active)
  const totalStock = activeVariants.reduce((acc, v) => acc + v.stock, 0)
  const minPrice = Math.min(...activeVariants.map(v => v.sale_price))
  const maxPrice = Math.max(...activeVariants.map(v => v.sale_price))
  
  const isStockLow = activeVariants.some(v => v.stock <= v.min_stock && v.stock > 0)
  const isOutOfStock = totalStock === 0

  return (
    <Card className="group relative overflow-hidden bg-[#FAF7F2] border-[#C8A96E]/20 hover:border-[#7B3F00]/30 transition-all duration-300">
      <div className="aspect-square relative flex items-center justify-center bg-muted/30 overflow-hidden">
        {mainImage ? (
          <Image
            src={mainImage}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <Package className="w-12 h-12 text-[#C8A96E]/40" />
        )}
        
        <Badge 
          className="absolute top-2 left-2 text-white border-none"
          style={{ backgroundColor: CATEGORY_COLORS[product.category] || CATEGORY_COLORS.OTRO }}
        >
          {product.category}
        </Badge>

        {!product.is_active && (
          <div className="absolute inset-0 bg-white/60 flex items-center justify-center backdrop-blur-[1px]">
            <Badge variant="outline" className="text-black border-black bg-white/80">INACTIVO</Badge>
          </div>
        )}

        {/* Overlay Buttons */}
        <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
           <Button 
            size="sm" 
            variant="secondary" 
            className="rounded-full h-10 w-10 p-0 bg-white hover:bg-[#7B3F00] hover:text-white"
            onClick={() => onView?.(product.id)}
          >
            <Eye className="h-4 w-4" />
          </Button>
          <Button 
            size="sm" 
            variant="secondary" 
            className="rounded-full h-10 w-10 p-0 bg-white hover:bg-[#7B3F00] hover:text-white"
            onClick={() => onEdit?.(product.id)}
          >
            <Edit className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <CardContent className="p-4">
        <h3 className="font-semibold text-[#7B3F00] truncate">{product.name}</h3>
        <p className="text-sm text-muted-foreground mb-2">
          {activeVariants.length} variantes
        </p>
        
        <div className="flex justify-between items-baseline">
          <span className="font-bold text-[#7B3F00]">
            {minPrice === maxPrice 
              ? formatCOP(minPrice) 
              : `${formatCOP(minPrice)} - ${formatCOP(maxPrice)}`}
          </span>
          
          {isOutOfStock ? (
            <Badge variant="destructive" className="bg-red-500">Agotado</Badge>
          ) : isStockLow ? (
            <Badge className="bg-orange-500 text-white border-none">Stock Bajo</Badge>
          ) : (
            <Badge className="bg-green-600 text-white border-none">En Stock</Badge>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
