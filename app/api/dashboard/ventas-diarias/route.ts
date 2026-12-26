import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma/client'
import { withAuth } from '@/lib/auth/guards'
import { format, subDays } from 'date-fns'

// Fila cruda de la consulta: Postgres devuelve SUM/COUNT como bigint
type VentaDiariaRow = {
  fecha: Date
  total: bigint | null
  transacciones: bigint
}

export const GET = withAuth(async (req, { user }) => {
  if (!['SUPERADMIN', 'ADMIN'].includes(user.role)) {
    return NextResponse.json({ error: 'No autorizado', code: 'UNAUTHORIZED' }, { status: 403 })
  }

  const { searchParams } = new URL(req.url)
  const diasRaw = searchParams.get('dias')
  const dias = Math.min(Math.max(parseInt(diasRaw || '30'), 7), 90)

  try {
    const startDate = subDays(new Date(), dias)

    // Agrupar por fecha usando queryRaw para TZ específica
    const results = await prisma.$queryRaw<VentaDiariaRow[]>`
      SELECT 
        DATE(created_at AT TIME ZONE 'UTC' AT TIME ZONE 'America/Bogota') as fecha,
        SUM(total_amount) as total,
        COUNT(id) as transacciones
      FROM sales
      WHERE created_at >= ${startDate} AND status = 'COMPLETADA'
      GROUP BY DATE(created_at AT TIME ZONE 'UTC' AT TIME ZONE 'America/Bogota')
      ORDER BY fecha ASC
    `

    // Rellenar gaps (días sin ventas)
    const dailyData = []
    for (let i = dias - 1; i >= 0; i--) {
      const d = subDays(new Date(), i)
      const dateStr = format(d, 'yyyy-MM-dd')
      const match = results.find(r => format(new Date(r.fecha), 'yyyy-MM-dd') === dateStr)
      
      dailyData.push({
        fecha: dateStr,
        total: Number(match?.total || 0),
        transacciones: Number(match?.transacciones || 0)
      })
    }

    return NextResponse.json({ data: dailyData })
  } catch (error) {
    console.error('Error fetching daily sales:', error)
    return NextResponse.json({ error: 'Error interno', code: 'SERVER_ERROR' }, { status: 500 })
  }
})
