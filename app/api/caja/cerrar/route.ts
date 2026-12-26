import { NextResponse } from 'next/server'
import { ZodError } from 'zod'
import { prisma } from '@/lib/prisma/client'
import { withAuth } from '@/lib/auth/guards'
import { hasPermission } from '@/lib/auth/permissions'
import { logAudit } from '@/lib/auth/audit'
import { cajaCerrarSchema } from '@/lib/validations/caja.schemas'
import { format } from 'date-fns'
import { toZonedTime } from 'date-fns-tz'

const BOGOTA_TZ = 'America/Bogota'

export const POST = withAuth(async (req, { user }) => {
  if (!hasPermission(user.role, 'caja', 'cerrar')) {
    return NextResponse.json({ error: 'Acceso denegado', code: 'FORBIDDEN' }, { status: 403 })
  }

  try {
    const body = await req.json()
    const { closing_balance, notes } = cajaCerrarSchema.parse(body)

    const today = toZonedTime(new Date(), BOGOTA_TZ)
    const dateOnly = new Date(format(today, 'yyyy-MM-dd'))

    const caja = await prisma.cashRegister.findUnique({
      where: { date: dateOnly }
    })

    if (!caja || caja.status !== 'ABIERTA') {
      return NextResponse.json({
        error: 'No hay una caja abierta para cerrar hoy',
        code: 'CASH_REGISTER_NOT_OPEN'
      }, { status: 400 })
    }

    // El efectivo esperado en caja = base inicial + ventas en efectivo del día.
    // Las ventas por Nequi/Bancolombia/Transferencia no mueven el efectivo físico.
    const expectedBalance = caja.opening_balance + caja.total_cash_sales
    const difference = closing_balance - expectedBalance

    const updated = await prisma.cashRegister.update({
      where: { id: caja.id },
      data: {
        closing_balance,
        expected_balance: expectedBalance,
        difference,
        status: difference === 0 ? 'CUADRADA' : 'DESCUADRADA',
        closed_by: user.id,
        closed_at: new Date(),
        notes: notes ?? caja.notes,
      }
    })

    await logAudit({
      userId: user.id,
      userName: user.name,
      action: 'UPDATE',
      tableName: 'cash_registers',
      recordId: updated.id,
      oldValues: caja,
      newValues: updated,
      request: req
    })

    return NextResponse.json({ data: updated })
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: 'Datos inválidos', details: error.issues }, { status: 400 })
    }
    console.error('Error cerrando caja:', error)
    return NextResponse.json({ error: 'Error al cerrar la caja' }, { status: 500 })
  }
})
