import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma/client'
import { withAuth } from '@/lib/auth/guards'
import { logAudit } from '@/lib/auth/audit'

export const GET = withAuth(async (req, { user }) => {
  if (!['SUPERADMIN', 'ADMIN'].includes(user.role)) {
    return NextResponse.json({ error: 'No autorizado', code: 'UNAUTHORIZED' }, { status: 403 })
  }

  try {
    const alerts = await prisma.systemAlert.findMany({
      where: { is_read: false },
      orderBy: { created_at: 'desc' },
      take: 20,
      select: {
        id: true,
        type: true,
        title: true,
        message: true,
        reference_id: true,
        created_at: true
      }
    })

    return NextResponse.json({ data: alerts })
  } catch (error) {
    console.error('Error fetching alerts:', error)
    return NextResponse.json({ error: 'Error interno', code: 'SERVER_ERROR' }, { status: 500 })
  }
})

export const PATCH = withAuth(async (req, { user }) => {
  if (!['SUPERADMIN', 'ADMIN'].includes(user.role)) {
    return NextResponse.json({ error: 'No autorizado', code: 'UNAUTHORIZED' }, { status: 403 })
  }

  try {
    const body = await req.json()
    const { id } = body

    if (!id) {
      return NextResponse.json({ error: 'ID requerido', code: 'BAD_REQUEST' }, { status: 400 })
    }

    const alert = await prisma.systemAlert.update({
      where: { id },
      data: { is_read: true }
    })

    await logAudit({
      userId: user.id,
      userName: user.name,
      action: 'UPDATE',
      tableName: 'system_alerts',
      recordId: id,
      newValues: { is_read: true },
      request: req
    })

    return NextResponse.json({ data: alert })
  } catch (error) {
    console.error('Error updating alert:', error)
    return NextResponse.json({ error: 'Error interno', code: 'SERVER_ERROR' }, { status: 500 })
  }
})
