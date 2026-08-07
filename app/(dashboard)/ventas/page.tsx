import ComingSoon from '@/components/shared/ComingSoon'
import { Receipt } from 'lucide-react'

export default function VentasPage() {
  return (
    <ComingSoon 
      titulo="Historial de Ventas" 
      descripcion="Consulta de facturas, devoluciones y reportes detallados de transacciones."
      icono={<Receipt className="h-12 w-12 text-brand-primary" />}
      tareaNumero={6}
    />
  )
}
