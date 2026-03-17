import ComingSoon from '@/components/shared/ComingSoon'
import { BarChart3 } from 'lucide-react'

export default function ReportesPage() {
  return (
    <ComingSoon 
      titulo="Reportes y Estadísticas" 
      descripcion="Análisis profundo de rentabilidad, tendencias de ventas y desempeño del inventario."
      icono={BarChart3}
      tareaNumero={9}
    />
  )
}
