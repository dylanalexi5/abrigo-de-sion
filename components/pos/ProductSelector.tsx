'use client'

import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Search, Loader2 } from 'lucide-react'
import { usePosProducts } from '@/hooks/pos/use-pos-products'
import ProductCard from './ProductCard'

interface ProductSelectorProps {
  searchQuery: string
  onSearchChange: (q: string) => void
  selectedCategory?: string
  onCategoryChange: (cat: string | undefined) => void
}

const CATEGORIES = ['RUANA', 'CHAQUETA', 'BUFANDA', 'COBIJA', 'OTRO']

export default function ProductSelector({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange
}: ProductSelectorProps) {
  const { data: variants, isLoading } = usePosProducts(searchQuery, selectedCategory)

  return (
    <div className="flex-1 flex flex-col gap-4 overflow-hidden">
      {/* Search & Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1 group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
          <Input
            placeholder="Buscar por nombre o SKU..."
            className="pl-10 h-11 border-slate-200 focus-visible:ring-primary/20 bg-white"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          <Button
            variant={!selectedCategory ? 'default' : 'outline'}
            size="sm"
            onClick={() => onCategoryChange(undefined)}
            className="rounded-full"
          >
            Todos
          </Button>
          {CATEGORIES.map((cat) => (
            <Button
              key={cat}
              variant={selectedCategory === cat ? 'default' : 'outline'}
              size="sm"
              onClick={() => onCategoryChange(cat)}
              className="rounded-full"
            >
              {cat}
            </Button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <ScrollArea className="flex-1 pr-4">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center p-20 text-slate-500 gap-4">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p>Buscando en el inventario...</p>
          </div>
        ) : !variants || variants.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-20 text-slate-500 gap-2 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50">
            <p className="font-medium">No encontramos productos</p>
            <p className="text-sm">Prueba con otra búsqueda o filtro</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {variants.map((v) => (
              <ProductCard key={v.id} variant={v} />
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  )
}
