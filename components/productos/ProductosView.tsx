'use client'

import React, { useCallback, useState } from 'react'
import PageHeader from '@/components/shared/PageHeader'
import { Button } from '@/components/ui/button'
import { Plus, Package, AlertTriangle, CheckCircle2, ShoppingBag, type LucideIcon } from 'lucide-react'
import { ProductFilters } from './ProductFilters'
import { ProductCard } from './ProductCard'
import { ProductTable } from './ProductTable'
import { ProductForm } from './ProductForm'
import { useProductos, type ProductosFilters } from '@/hooks/productos/use-productos'
import type { ProductWithVariants } from '@/types/products'
import { Skeleton } from '@/components/ui/skeleton'

export function ProductosView({ userRole }: { userRole: string }) {
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid')
  const [filters, setFilters] = useState<ProductosFilters>({ page: 1, limit: 12 })
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<ProductWithVariants | null>(null)

  const { data, isLoading } = useProductos(filters)

  const products = data?.data || []
  const stats = data?.stats || {
    totalProductos: 0,
    productosActivos: 0,
    stockCritico: 0,
    totalUnidades: 0
  }

  // Estable entre renders: ProductFilters lo usa como dependencia de su efecto
  const handleFilterChange = useCallback((newFilters: ProductosFilters) => {
    setFilters((prev) => ({ ...prev, ...newFilters }))
  }, [])

  const handleEdit = (id: string) => {
    const product = products.find((p) => p.id === id)
    setEditingProduct(product ?? null)
    setIsFormOpen(true)
  }

  const handleNew = () => {
    setEditingProduct(null)
    setIsFormOpen(true)
  }

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Catálogo de Productos" 
        description="Gestiona tus ruanas, chaquetas y accesorios."
        actions={
          <Button onClick={handleNew} className="bg-[#7B3F00] hover:bg-[#633200] text-white">
            <Plus className="h-4 w-4 mr-2" />
            Nuevo Producto
          </Button>
        }
      />

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard 
          title="Total Productos" 
          value={stats.totalProductos} 
          icon={Package} 
          color="text-blue-600" 
          bg="bg-blue-50" 
        />
        <StatCard 
          title="Activos" 
          value={stats.productosActivos} 
          icon={CheckCircle2} 
          color="text-green-600" 
          bg="bg-green-50" 
        />
        <StatCard 
          title="Stock Crítico" 
          value={stats.stockCritico} 
          icon={AlertTriangle} 
          color="text-orange-600" 
          bg="bg-orange-50" 
        />
        <StatCard 
          title="Total Unidades" 
          value={stats.totalUnidades} 
          icon={ShoppingBag} 
          color="text-[#7B3F00]" 
          bg="bg-[#FAF7F2]" 
        />
      </div>

      <ProductFilters 
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onFilterChange={handleFilterChange}
        totalShowing={products.length}
        totalItems={data?.total || 0}
      />

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <Skeleton key={i} className="h-[300px] w-full rounded-xl bg-muted/40" />
          ))}
        </div>
      ) : products.length > 0 ? (
        viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard 
                key={product.id} 
                product={product} 
                onEdit={handleEdit}
              />
            ))}
          </div>
        ) : (
          <ProductTable 
            products={products} 
            onEdit={handleEdit}
            onView={() => {}} // TODO
            onToggleActive={() => {}}
          />
        )
      ) : (
        <div className="flex flex-col items-center justify-center py-20 bg-muted/10 rounded-xl border-2 border-dashed border-[#C8A96E]/20 text-center">
          <Package className="h-12 w-12 text-[#C8A96E]/40 mb-4" />
          <h3 className="text-lg font-semibold text-[#7B3F00]">No hay productos</h3>
          <p className="text-muted-foreground">Ajusta los filtros o crea uno nuevo.</p>
        </div>
      )}

      <ProductForm 
        open={isFormOpen} 
        onOpenChange={setIsFormOpen} 
        product={editingProduct}
        userRole={userRole}
      />
    </div>
  )
}

interface StatCardProps {
  title: string
  value: number
  icon: LucideIcon
  color: string
  bg: string
}

function StatCard({ title, value, icon: Icon, color, bg }: StatCardProps) {
  return (
    <div className={`p-4 rounded-xl border border-[#C8A96E]/10 bg-white flex items-center gap-4`}>
      <div className={`p-3 rounded-lg ${bg}`}>
        <Icon className={`h-5 w-5 ${color}`} />
      </div>
      <div>
        <p className="text-xs text-muted-foreground uppercase font-bold">{title}</p>
        <p className="text-2xl font-bold text-[#7B3F00]">{value}</p>
      </div>
    </div>
  )
}
