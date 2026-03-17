import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma/client'
import { withAuth } from '@/lib/auth/guards'
import { startOfDay, endOfDay } from 'date-fns'
import { toZonedTime } from 'date-fns-tz'

export const GET = withAuth(async () => {
  try {
    const timeZone = 'America/Bogota'
    const now = new Date()
    const zonedNow = toZonedTime(now, timeZone)
    
    const start = startOfDay(zonedNow)
    const end = endOfDay(zonedNow)

    const cashRegister = await prisma.cashRegister.findFirst({
      where: {
        opened_at: {
          gte: start,
          lte: end
        }
      },
      select: {
        id: true,
        status: true,
        opening_balance: true,
        opened_at: true,
        opened_by: true
      },
      orderBy: {
        opened_at: 'desc'
      }
    })

    return NextResponse.json({
      data: {
        isOpen: cashRegister?.status === 'ABIERTA',
        status: cashRegister?.status || 'SIN_ABRIR',
        id: cashRegister?.id || null
      }
    })
  } catch (error) {
    return NextResponse.json({ data: { isOpen: false, status: 'ERROR' } })
  }
})
