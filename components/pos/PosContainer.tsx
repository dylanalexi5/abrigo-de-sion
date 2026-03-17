'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import ProductSelector from './ProductSelector'
import CartDrawer from './CartDrawer'
import { usePosStore } from '@/stores/pos.store'
import { PanelTop, ShoppingCart } from 'lucide-react'

export default function PosContainer() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>()
  const itemsCount = usePosStore((state) => state.items.reduce((acc, i) => acc + i.quantity, 0))

  return (
    <div className="flex flex-col h-[calc(100vh-theme(spacing.24))] gap-6 p-4 md:p-6 lg:flex-row bg-slate-50/50">
      {/* Columna Izquierda: Productos */}
      <div className="flex-1 flex flex-col gap-4 overflow-hidden min-w-0">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <PanelTop className="w-6 h-6 text-primary" />
              Punto de Venta
            </h1>
            <p className="text-sm text-slate-500">Selecciona los productos para facturar</p>
          </div>
        </div>
        
        <ProductSelector 
          onSearchChange={setSearchQuery} 
          onCategoryChange={setSelectedCategory}
          searchQuery={searchQuery}
          selectedCategory={selectedCategory}
        />
      </div>

      {/* Columna Derecha: Carrito */}
      <aside className="w-full lg:w-[400px] flex flex-col gap-4 h-full min-h-[500px]">
        <Card className="flex-1 flex flex-col overflow-hidden border-slate-200 shadow-xl shadow-slate-200/50">
          <div className="p-4 border-b border-slate-100 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
            <h2 className="font-bold flex items-center justify-between text-slate-800">
              <span className="flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-primary" />
                Resumen de Venta
              </span>
              <span className="bg-primary/10 text-primary text-xs px-2 py-0.5 rounded-full ring-1 ring-primary/20">
                {itemsCount} ítems
              </span>
            </h2>
          </div>
          
          <CartDrawer />
        </Card>
      </aside>
    </div>
  )
}
