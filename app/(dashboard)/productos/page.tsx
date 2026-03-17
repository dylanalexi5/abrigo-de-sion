import { getSession } from '@/lib/auth/session'
import { redirect } from 'next/navigation'
import { ProductosView } from '@/components/productos/ProductosView'

export default async function ProductosPage() {
  const session = await getSession()

  if (!session) {
    redirect('/login')
  }

  // Vendedor no tiene acceso a gestión completa de catálogo (según requerimientos de admin)
  // Pero podría ver el listado si se permite. Los requisitos dicen "Product Management (Admin)".
  if (session.role === 'VENDEDOR') {
    redirect('/pos')
  }

  return <ProductosView userRole={session.role} />
}
