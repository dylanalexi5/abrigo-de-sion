import { Metadata } from 'next'
import { redirect } from 'next/navigation'
import PosContainer from '@/components/pos/PosContainer'
import { getSession } from '@/lib/auth/session'
import { hasPermission } from '@/lib/auth/permissions'

export const metadata: Metadata = {
  title: 'Punto de Venta | Abrigo de Sión',
  description: 'Sistema de facturación rápida',
}

export default async function PosPage() {
  const session = await getSession()

  if (!session) {
    redirect('/login')
  }

  // Mismo permiso que exige /api/pos/checkout
  if (!hasPermission(session.role, 'ventas', 'crear')) {
    redirect('/unauthorized')
  }

  return <PosContainer />
}
