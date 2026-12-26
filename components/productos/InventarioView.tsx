'use client'

import React, { useState } from 'react'
import PageHeader from '@/components/shared/PageHeader'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { History, Package, ShieldAlert, TrendingUp } from 'lucide-react'
import { useProductos } from '@/hooks/productos/use-productos'
import { useMovimientos } from '@/hooks/inventario/use-inventario'
import { MovimientosTable } from './MovimientosTable'
import { AjusteStockModal } from './AjusteStockModal'
import { Skeleton } from '@/components/ui/skeleton'
import type { VariantWithProduct } from '@/types/products'

export function InventarioView() {
  const [selectedVariant, setSelectedVariant] = useState<VariantWithProduct | null>(null)
  const [isAjusteOpen, setIsAjusteOpen] = useState(false)
  
  // Usar hook de productos con filtro de stock bajo por defecto
  const { data: lowStockData, isLoading: loadingLow } = useProductos({ stock_status: 'low', limit: 5 })
  const { data: movementsData, isLoading: loadingMoves } = useMovimientos({ limit: 20 })

  const handleAdjust = (variant: VariantWithProduct) => {
    setSelectedVariant(variant)
    setIsAjusteOpen(true)
  }

  return (
    <div className="space-y-6 text-[#7B3F00]">
      <PageHeader 
        title="Gestión de Inventario" 
        description="Control de existencias, ajustes manuales e historial de movimientos."
      />

      <Tabs defaultValue="stock" className="w-full">
        <TabsList className="bg-[#FAF7F2] border border-[#C8A96E]/20">
          <TabsTrigger value="stock" className="data-[state=active]:bg-[#7B3F00] data-[state=active]:text-white">
            <Package className="h-4 w-4 mr-2" />
            Control de Stock
          </TabsTrigger>
          <TabsTrigger value="movimientos" className="data-[state=active]:bg-[#7B3F00] data-[state=active]:text-white">
            <History className="h-4 w-4 mr-2" />
            Historial de Movimientos
          </TabsTrigger>
        </TabsList>

        <TabsContent value="stock" className="space-y-6 pt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border-[#C8A96E]/20 bg-white shadow-sm overflow-hidden">
              <CardHeader className="bg-[#FAF7F2]/50 border-b border-[#C8A96E]/10">
                <CardTitle className="text-sm flex items-center text-orange-600">
                  <ShieldAlert className="h-4 w-4 mr-2" />
                  Alertas de Stock Bajo
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {loadingLow ? (
                  <div className="p-4 space-y-3">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                ) : lowStockData?.data && lowStockData.data.length > 0 ? (
                  <div className="divide-y divide-[#C8A96E]/10">
                    {lowStockData.data.map((p) => (
                      p.variants.filter((v) => v.stock <= v.min_stock).map((v) => (
                        <div key={v.id} className="flex items-center justify-between p-4 hover:bg-[#FAF7F2]/30 transition-colors">
                          <div className="flex flex-col">
                            <span className="font-semibold text-sm">{p.name}</span>
                            <span className="text-xs text-muted-foreground">{v.color} / {v.size} — SKU: {v.sku}</span>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <p className="text-sm font-bold text-red-600">{v.stock} unid.</p>
                              <p className="text-[10px] text-muted-foreground">Mín: {v.min_stock}</p>
                            </div>
                            <Button size="sm" variant="outline" onClick={() => handleAdjust({ ...v, product: p })}>
                              Ajustar
                            </Button>
                          </div>
                        </div>
                      ))
                    ))}
                  </div>
                ) : (
                  <div className="p-10 text-center text-muted-foreground">
                    <p className="text-sm">No hay alertas de stock bajo actualmente.</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="border-[#C8A96E]/20 bg-white shadow-sm overflow-hidden">
               <CardHeader className="bg-[#FAF7F2]/50 border-b border-[#C8A96E]/10">
                <CardTitle className="text-sm flex items-center text-green-600">
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Resumen de Rotación
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <p className="text-xs text-muted-foreground text-center italic mb-4">
                  Visualización próximamente disponible integrada con analítica de ventas.
                </p>
                {/* Aquí podría ir un mini-gráfico de Recharts */}
                <div className="h-32 flex items-center justify-center bg-muted/5 rounded border border-dashed border-[#C8A96E]/20">
                  <Package className="h-8 w-8 text-[#C8A96E]/20" />
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="border-[#C8A96E]/20">
            <CardHeader>
              <CardTitle className="text-lg">Buscador Rápido de Inventario</CardTitle>
            </CardHeader>
            <CardContent>
               <p className="text-sm text-muted-foreground mb-4">Usa la tabla de productos para buscar y realizar ajustes rápidos.</p>
               <Button variant="outline" className="border-[#7B3F00] text-[#7B3F00] hover:bg-[#FAF7F2]" onClick={() => window.location.href='/productos'}>
                  Ir al catálogo completo
               </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="movimientos" className="pt-4">
          <Card className="border-[#C8A96E]/20">
            <CardContent className="p-0">
              {loadingMoves ? (
                <div className="p-8 space-y-4">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-40 w-full" />
                </div>
              ) : (
                <MovimientosTable movements={movementsData?.data || []} />
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <AjusteStockModal 
        open={isAjusteOpen} 
        onOpenChange={setIsAjusteOpen} 
        variant={selectedVariant}
      />
    </div>
  )
}
