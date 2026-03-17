import ComingSoon from '@/components/shared/ComingSoon'
import { Settings } from 'lucide-react'

export default function ConfiguracionPage() {
  return (
    <ComingSoon 
      titulo="Configuración del Sistema" 
      descripcion="Parámetros globales, gestión de usuarios, roles, permisos y backups de seguridad."
      icono={Settings}
      tareaNumero={10}
    />
  )
}
