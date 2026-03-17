import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth/session'
import DashboardView from '@/components/dashboard/DashboardView'

export default async function DashboardPage() {
  const session = await getSession()

  if (!session) {
    redirect('/login')
  }

  // Verificar rol
  if (session.role === 'VENDEDOR') {
    redirect('/pos')
  }

  if (!['SUPERADMIN', 'ADMIN'].includes(session.role)) {
    redirect('/unauthorized')
  }

  return <DashboardView />
}
