'use client'

import { 
  Users, 
  ShoppingBag, 
  TrendingUp, 
  AlertCircle,
  Calendar
} from 'lucide-react'
import { useDashboardKpis } from '@/hooks/dashboard/use-dashboard-kpis'
import { useVentasDiarias } from '@/hooks/dashboard/use-ventas-diarias'
import { useVentasCategoria } from '@/hooks/dashboard/use-ventas-categoria'
import { useMetodosPago } from '@/hooks/dashboard/use-metodos-pago'
import { useTopProductos } from '@/hooks/dashboard/use-top-productos'
import { useAlertas, useMarcarAlertaLeida } from '@/hooks/dashboard/use-alertas'
import { useDashboardStore } from '@/stores/dashboard.store'
import { formatCOP, type DatePeriod } from '@/lib/utils/format'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

// Widgets
import KpiCard from './KpiCard'
import GraficaVentasDiarias from './GraficaVentasDiarias'
import GraficaCategorias from './GraficaCategorias'
import GraficaMetodosPago from './GraficaMetodosPago'
import TablaTopProductos from './TablaTopProductos'
import PanelAlertas from './PanelAlertas'
import IndicadorCaja from './IndicadorCaja'
import TickerUltimaVenta from './TickerUltimaVenta'
import { useRealtimeAlerts } from '@/hooks/use-realtime-updates'

export default function DashboardView() {
  const { periodoSeleccionado, setPeriodo } = useDashboardStore()
  
  // Activar actualizaciones en tiempo real
  useRealtimeAlerts()
  
  // Hooks de datos
  const { data: kpis, isLoading: loadingKpis } = useDashboardKpis()
  const { data: ventasDiarias, isLoading: loadingVentas } = useVentasDiarias(30)
  const { data: ventasCat, isLoading: loadingCat } = useVentasCategoria()
  const { data: metodosPago, isLoading: loadingMetodos } = useMetodosPago()
  const { data: topProductos, isLoading: loadingTop } = useTopProductos('top')
  const { data: productosDormidos, isLoading: loadingDormidos } = useTopProductos('dormidos')
  const { data: alertas, isLoading: loadingAlertas } = useAlertas()
  const { mutate: marcarLeida } = useMarcarAlertaLeida()

  const periodos: { id: DatePeriod; label: string }[] = [
    { id: 'today', label: 'Hoy' },
    { id: 'week', label: 'Semana' },
    { id: 'month', label: 'Mes' },
    { id: 'year', label: 'Año' },
  ]

  return (
    <div className="space-y-6 pb-20">
      {/* Header & Filtros */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-playfair tracking-tight">Panel de Control</h1>
          <p className="text-sm text-gray-500">Resumen operativo de El Abrigo de Sión</p>
        </div>
        
        <div className="flex items-center bg-white p-1 rounded-xl shadow-sm border border-gray-100">
          <Calendar className="h-4 w-4 text-gray-400 mx-2" />
          <div className="h-4 w-[1px] bg-gray-100 mr-2" />
          <div className="flex gap-1">
            {periodos.map((p) => (
              <Button
                key={p.id}
                variant="ghost"
                size="sm"
                className={cn(
                  "h-8 px-4 rounded-lg text-xs font-bold transition-all",
                  periodoSeleccionado === p.id 
                    ? "bg-brand-primary text-white shadow-sm hover:bg-brand-primary" 
                    : "text-gray-500 hover:bg-gray-50"
                )}
                onClick={() => setPeriodo(p.id)}
              >
                {p.label}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Fila 1: Indicador de Caja */}
      <IndicadorCaja caja={kpis?.cajaHoy || { exists: false }} />

      {/* Fila 2: KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          titulo="Ventas de Hoy"
          valor={formatCOP(kpis?.ventasHoy?.total || 0)}
          subtitulo={`${kpis?.ventasHoy?.transacciones || 0} transacciones`}
          icono={ShoppingBag}
          colorIcono="text-brand-primary"
          isLoading={loadingKpis}
        />
        <KpiCard
          titulo="Ventas del Mes"
          valor={formatCOP(kpis?.ventasMes?.total || 0)}
          cambio={kpis?.ventasMes?.cambio}
          icono={TrendingUp}
          colorIcono="text-blue-600"
          isLoading={loadingKpis}
        />
        <KpiCard
          titulo="Ganancias del Mes"
          valor={formatCOP(kpis?.gananciasMes?.total || 0)}
          subtitulo={`Margen prom: ${kpis?.gananciasMes?.margenPromedio.toFixed(1)}%`}
          icono={Users}
          colorIcono="text-green-600"
          isLoading={loadingKpis}
        />
        <KpiCard
          titulo="Stock Crítico"
          valor={kpis?.stockCritico?.toString() || '0'}
          subtitulo="Variantes bajo el mínimo"
          icono={AlertCircle}
          colorIcono="text-red-600"
          isLoading={loadingKpis}
        />
      </div>

      {/* Fila 3: Ventas Diarias + Alertas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <GraficaVentasDiarias data={ventasDiarias || []} isLoading={loadingVentas} />
        </div>
        <div className="lg:col-span-1">
          <PanelAlertas 
            alertas={alertas || []} 
            onMarcarLeida={(id) => marcarLeida(id)} 
            isLoading={loadingAlertas} 
          />
        </div>
      </div>

      {/* Fila 4: Categorías, Métodos Pago, Top Productos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <GraficaCategorias data={ventasCat || []} isLoading={loadingCat} />
        <GraficaMetodosPago data={metodosPago || []} isLoading={loadingMetodos} />
        <TablaTopProductos data={topProductos || []} tipo="top" isLoading={loadingTop} />
      </div>

      {/* Fila 5: Dormidos + Placeholder */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TablaTopProductos data={productosDormidos || []} tipo="dormidos" isLoading={loadingDormidos} />
        <div className="bg-gray-50/50 rounded-xl border-2 border-dashed border-gray-200 flex items-center justify-center p-8">
           <p className="text-gray-400 text-sm font-medium italic">Widget adicional disponible en futuras tareas</p>
        </div>
      </div>

      {/* Ticker Floating Bottom */}
      <div className="fixed bottom-0 left-0 right-0 z-40 md:left-64 transition-all duration-300">
         <TickerUltimaVenta />
      </div>
    </div>
  )
}
