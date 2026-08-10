import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma/client'
import { withAuth } from '@/lib/auth/guards'
import { toZonedTime } from 'date-fns-tz'

const BOGOTA_TZ = 'America/Bogota'

export const GET = withAuth(async (req, { user }) => {
  if (!['SUPERADMIN', 'ADMIN'].includes(user.role)) {
    return NextResponse.json({ error: 'No autorizado', code: 'UNAUTHORIZED' }, { status: 403 })
  }

  const nowBogota = toZonedTime(new Date(), BOGOTA_TZ)
  const startOfDay = new Date(nowBogota)
  startOfDay.setHours(0, 0, 0, 0)
  
  const startOfMonth = new Date(nowBogota.getFullYear(), nowBogota.getMonth(), 1)
  const startOfPrevMonth = new Date(nowBogota.getFullYear(), nowBogota.getMonth() - 1, 1)
  const endOfPrevMonth = new Date(nowBogota.getFullYear(), nowBogota.getMonth(), 0)

  try {
    const [
      ventasHoy,
      unidadesHoy,
      ventasMes,
      ventasMesAnterior,
      cajaHoy,
      stockCritico,
      alertasNoLeidas
    ] = await prisma.$transaction([
      // 1. Ventas Hoy
      prisma.sale.aggregate({
        where: {
          created_at: { gte: startOfDay },
          status: 'COMPLETADA'
        },
        _sum: { total_amount: true },
        _count: { id: true }
      }),

      // 1b. Unidades vendidas hoy (suma de items de las ventas de hoy)
      prisma.saleItem.aggregate({
        where: {
          sale: {
            created_at: { gte: startOfDay },
            status: 'COMPLETADA'
          }
        },
        _sum: { quantity: true }
      }),

      // 2. Ventas Mes Actual
      prisma.sale.aggregate({
        where: {
          created_at: { gte: startOfMonth },
          status: 'COMPLETADA'
        },
        _sum: { total_amount: true, gross_profit: true }
      }),
      
      // 3. Ventas Mes Anterior
      prisma.sale.aggregate({
        where: {
          created_at: { gte: startOfPrevMonth, lte: endOfPrevMonth },
          status: 'COMPLETADA'
        },
        _sum: { total_amount: true }
      }),
      
      // 4. Caja Hoy
      prisma.cashRegister.findFirst({
        where: {
          date: startOfDay // El campo date es @unique @db.Date
        }
      }),
      
      // 5. Stock Crítico
      prisma.productVariant.count({
        where: {
          stock: { lte: prisma.productVariant.fields.min_stock },
          is_active: true
        }
      }),
      
      // 6. Alertas no leídas
      prisma.systemAlert.count({
        where: { is_read: false }
      })
    ])

    // Calcular cambio porcentual
    const totalMes = ventasMes._sum.total_amount || 0
    const totalAnterior = ventasMesAnterior._sum.total_amount || 0
    const cambio = totalAnterior === 0 ? 100 : ((totalMes - totalAnterior) / totalAnterior) * 100

    // Margen promedio
    const ganancias = ventasMes._sum.gross_profit || 0
    const margenPromedio = totalMes === 0 ? 0 : (ganancias / totalMes) * 100

    return NextResponse.json({
      data: {
        ventasHoy: {
          total: ventasHoy._sum.total_amount || 0,
          transacciones: ventasHoy._count.id || 0,
          unidades: unidadesHoy._sum.quantity || 0
        },
        ventasMes: {
          total: totalMes,
          anterior: totalAnterior,
          cambio
        },
        gananciasMes: {
          total: ganancias,
          margenPromedio
        },
        cajaHoy: cajaHoy ? {
          exists: true,
          status: cajaHoy.status,
          saldoEsperado: cajaHoy.expected_balance || 0
        } : { exists: false },
        stockCritico,
        alertasNoLeidas
      }
    })
  } catch (error) {
    console.error('Error fetching dashboard KPIs:', error)
    return NextResponse.json({ error: 'Error interno del servidor', code: 'INTERNAL_ERROR' }, { status: 500 })
  }
})
