import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma/client'
import { withAuth } from '@/lib/auth/guards'

export const GET = withAuth(async (req) => {
  const { searchParams } = new URL(req.url)
  const unread = searchParams.get('unread') === 'true'
  const limit = parseInt(searchParams.get('limit') || '5')

  try {
    const alerts = await prisma.systemAlert.findMany({
      where: unread ? { is_read: false } : {},
      orderBy: { created_at: 'desc' },
      take: limit
    })

    const total = await prisma.systemAlert.count({
      where: unread ? { is_read: false } : {}
    })

    return NextResponse.json({ data: alerts, total })
  } catch (error) {
    return NextResponse.json({ error: 'Error al obtener alertas' }, { status: 500 })
  }
}, { requiredRole: ['SUPERADMIN', 'ADMIN'] })
