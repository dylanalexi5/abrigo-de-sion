import ComingSoon from '@/components/shared/ComingSoon'
import { Truck } from 'lucide-react'

export default function ComprasPage() {
  return (
    <ComingSoon 
      titulo="Gestión de Compras" 
      descripcion="Registro de facturas de proveedores, abastecimiento de materia prima y control de costos."
      icono={<Truck className="h-12 w-12 text-brand-primary" />}
      tareaNumero={7}
    />
  )
}
