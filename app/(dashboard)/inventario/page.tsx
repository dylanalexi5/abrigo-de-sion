import { getSession } from '@/lib/auth/session'
import { redirect } from 'next/navigation'
import { InventarioView } from '@/components/productos/InventarioView'

export default async function InventarioPage() {
  const session = await getSession()

  if (!session) {
    redirect('/login')
  }

  // Solo Admin, Superadmin y Bodega
  if (!['SUPERADMIN', 'ADMIN', 'BODEGA'].includes(session.role)) {
    redirect('/unauthorized')
  }

  return <InventarioView />
}
