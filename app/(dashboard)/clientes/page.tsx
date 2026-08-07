import ComingSoon from '@/components/shared/ComingSoon'
import { Users } from 'lucide-react'

export default function ClientesPage() {
  return (
    <ComingSoon 
      titulo="Directorio de Clientes" 
      descripcion="Base de datos de clientes, historial de compras y programas de fidelización."
      icono={<Users className="h-12 w-12 text-brand-primary" />}
      tareaNumero={9}
    />
  )
}
