import { NextResponse } from 'next/server'
import { ZodError } from 'zod'
import { prisma } from '@/lib/prisma/client'
import { withAuth } from '@/lib/auth/guards'
import { hasPermission } from '@/lib/auth/permissions'
import { logAudit } from '@/lib/auth/audit'
import { cajaAbrirSchema } from '@/lib/validations/caja.schemas'
import { format } from 'date-fns'
import { toZonedTime } from 'date-fns-tz'

const BOGOTA_TZ = 'America/Bogota'

export const POST = withAuth(async (req, { user }) => {
  if (!hasPermission(user.role, 'caja', 'abrir')) {
    return NextResponse.json({ error: 'Acceso denegado', code: 'FORBIDDEN' }, { status: 403 })
  }

  try {
    const body = await req.json()
    const { opening_balance } = cajaAbrirSchema.parse(body)

    const today = toZonedTime(new Date(), BOGOTA_TZ)
    const dateOnly = new Date(format(today, 'yyyy-MM-dd'))

    const existing = await prisma.cashRegister.findUnique({
      where: { date: dateOnly }
    })

    if (existing) {
      if (existing.status === 'ABIERTA') {
        return NextResponse.json({
          error: 'La caja de hoy ya está abierta',
          code: 'CASH_REGISTER_ALREADY_OPEN'
        }, { status: 400 })
      }
      return NextResponse.json({
        error: 'La caja de hoy ya fue cerrada y no puede reabrirse',
        code: 'CASH_REGISTER_ALREADY_CLOSED'
      }, { status: 400 })
    }

    const caja = await prisma.cashRegister.create({
      data: {
        date: dateOnly,
        opened_by: user.id,
        opening_balance,
        status: 'ABIERTA',
      }
    })

    await logAudit({
      userId: user.id,
      userName: user.name,
      action: 'CREATE',
      tableName: 'cash_registers',
      recordId: caja.id,
      newValues: caja,
      request: req
    })

    return NextResponse.json({ data: caja }, { status: 201 })
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: 'Datos inválidos', details: error.issues }, { status: 400 })
    }
    console.error('Error abriendo caja:', error)
    return NextResponse.json({ error: 'Error al abrir la caja' }, { status: 500 })
  }
})
