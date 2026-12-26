'use client'

import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { LayoutGrid, List, Search, X } from 'lucide-react'
import { ProductCategory } from '@prisma/client'
import { useState, useEffect } from 'react'
import type { ProductosFilters } from '@/hooks/productos/use-productos'

interface ProductFiltersProps {
  onFilterChange: (filters: ProductosFilters) => void
  viewMode: 'grid' | 'table'
  onViewModeChange: (mode: 'grid' | 'table') => void
  totalShowing: number
  totalItems: number
}

export function ProductFilters({ 
  onFilterChange, 
  viewMode, 
  onViewModeChange, 
  totalShowing, 
  totalItems 
}: ProductFiltersProps) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<string>('all')
  const [status, setStatus] = useState<string>('all')
  const [stock, setStock] = useState<string>('all')

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      onFilterChange({ 
        search: search || undefined, 
        category: category === 'all' ? undefined : category,
        is_active: status === 'all' ? undefined : status === 'active',
        stock_status: stock === 'all' ? undefined : stock
      })
    }, 300)

    return () => clearTimeout(delayDebounceFn)
  }, [search, category, status, stock, onFilterChange])

  const clearFilters = () => {
    setSearch('')
    setCategory('all')
    setStatus('all')
    setStock('all')
  }

  const hasActiveFilters = search || category !== 'all' || status !== 'all' || stock !== 'all'

  return (
    <div className="space-y-4 mb-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Buscar por nombre, slug o SKU..." 
            className="pl-9 border-[#C8A96E]/20"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <Select value={category} onValueChange={(v) => setCategory(v || 'all')}>
          <SelectTrigger className="w-[150px] border-[#C8A96E]/20">
            <SelectValue placeholder="Categoría" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas</SelectItem>
            {Object.values(ProductCategory).map((cat) => (
              <SelectItem key={cat} value={cat as string}>{cat as string}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={status} onValueChange={(v) => setStatus(v || 'all')}>
          <SelectTrigger className="w-[130px] border-[#C8A96E]/20">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="active">Activos</SelectItem>
            <SelectItem value="inactive">Inactivos</SelectItem>
          </SelectContent>
        </Select>

        <Select value={stock} onValueChange={(v) => setStock(v || 'all')}>
          <SelectTrigger className="w-[130px] border-[#C8A96E]/20">
            <SelectValue placeholder="Stock" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todo</SelectItem>
            <SelectItem value="ok">Stock OK</SelectItem>
            <SelectItem value="low">Stock Bajo</SelectItem>
            <SelectItem value="out">Agotado</SelectItem>
          </SelectContent>
        </Select>

        <div className="flex border border-[#C8A96E]/20 rounded-md overflow-hidden">
          <Button 
            variant={viewMode === 'grid' ? 'secondary' : 'ghost'} 
            size="icon" 
            className="rounded-none h-9 w-9 bg-transparent"
            onClick={() => onViewModeChange('grid')}
          >
            <LayoutGrid className={`h-4 w-4 ${viewMode === 'grid' ? 'text-[#7B3F00]' : 'text-muted-foreground'}`} />
          </Button>
          <Button 
            variant={viewMode === 'table' ? 'secondary' : 'ghost'} 
            size="icon" 
            className="rounded-none h-9 w-9 bg-transparent"
            onClick={() => onViewModeChange('table')}
          >
            <List className={`h-4 w-4 ${viewMode === 'table' ? 'text-[#7B3F00]' : 'text-muted-foreground'}`} />
          </Button>
        </div>

        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="text-muted-foreground">
            <X className="h-4 w-4 mr-2" />
            Limpiar filtros
          </Button>
        )}
      </div>

      <div className="flex justify-between items-center text-sm text-muted-foreground px-1">
        <span>Mostrando {totalShowing} de {totalItems} productos</span>
      </div>
    </div>
  )
}
