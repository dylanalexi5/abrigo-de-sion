import ComingSoon from '@/components/shared/ComingSoon'
import { Shield } from 'lucide-react'

export default function AuditoriaPage() {
  return (
    <ComingSoon 
      titulo="Bitácora de Auditoría" 
      descripcion="Registro detallado de todas las acciones críticas realizadas en el sistema para control interno."
      icono={Shield}
      tareaNumero={10}
    />
  )
}
