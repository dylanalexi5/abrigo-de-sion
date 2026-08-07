import ComingSoon from '@/components/shared/ComingSoon'
import { Landmark } from 'lucide-react'

export default function CajaPage() {
  return (
    <ComingSoon 
      titulo="Gestión de Caja" 
      descripcion="Apertura, cierre, arqueo de caja y control de ingresos en efectivo."
      icono={<Landmark className="h-12 w-12 text-brand-primary" />}
      tareaNumero={8}
    />
  )
}
