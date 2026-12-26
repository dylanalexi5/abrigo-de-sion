import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma/client'
import { withAuth } from '@/lib/auth/guards'
import { getDateRange, type DatePeriod } from '@/lib/utils/format'

export const GET = withAuth(async (req, { user }) => {
  if (!['SUPERADMIN', 'ADMIN'].includes(user.role)) {
    return NextResponse.json({ error: 'No autorizado', code: 'UNAUTHORIZED' }, { status: 403 })
  }

  const { searchParams } = new URL(req.url)
  const periodo = (searchParams.get('periodo') as DatePeriod | null) || 'month'
  const { from, to } = getDateRange(periodo)

  try {
    const results = await prisma.sale.groupBy({
      by: ['payment_method'],
      where: {
        created_at: { gte: from, lte: to },
        status: 'COMPLETADA'
      },
      _sum: { total_amount: true }
    })

    const totalPeriodo = results.reduce((acc, curr) => acc + (curr._sum.total_amount || 0), 0)

    const data = results.map(r => ({
      metodo: r.payment_method,
      total: r._sum.total_amount || 0,
      porcentaje: totalPeriodo === 0 ? 0 : ((r._sum.total_amount || 0) / totalPeriodo) * 100
    })).sort((a, b) => b.total - a.total)

    return NextResponse.json({ data })
  } catch (error) {
    console.error('Error payment methods:', error)
    return NextResponse.json({ error: 'Error interno', code: 'SERVER_ERROR' }, { status: 500 })
  }
})
