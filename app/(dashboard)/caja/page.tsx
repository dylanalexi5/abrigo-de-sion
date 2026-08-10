import { getSession } from '@/lib/auth/session'
import { redirect } from 'next/navigation'
import { CajaView } from '@/components/caja/CajaView'

export default async function CajaPage() {
  const session = await getSession()

  if (!session) {
    redirect('/login')
  }

  if (!['SUPERADMIN', 'ADMIN', 'VENDEDOR'].includes(session.role)) {
    redirect('/unauthorized')
  }

  return <CajaView />
}
