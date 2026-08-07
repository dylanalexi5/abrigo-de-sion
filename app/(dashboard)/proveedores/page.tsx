import ComingSoon from '@/components/shared/ComingSoon'
import { Building2 } from 'lucide-react'

export default function ProveedoresPage() {
  return (
    <ComingSoon 
      titulo="Gestión de Proveedores" 
      descripcion="Registro de proveedores artesanos, catálogos de telas y materiales, y gestión de pedidos."
      icono={<Building2 className="h-12 w-12 text-brand-primary" />}
      tareaNumero={7}
    />
  )
}
