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
    const sales = await prisma.sale.findMany({
      where: {
        created_at: { gte: from, lte: to },
        status: 'COMPLETADA'
      },
      include: {
        items: {
          include: {
            variant: {
              include: {
                product: true
              }
            }
          }
        }
      }
    })

    const categoriesMap: Record<string, number> = {}
    let totalPeriodo = 0

    sales.forEach(sale => {
      sale.items.forEach(item => {
        const cat = item.variant.product.category
        const amount = item.subtotal
        categoriesMap[cat] = (categoriesMap[cat] || 0) + amount
        totalPeriodo += amount
      })
    })

    const data = Object.entries(categoriesMap).map(([categoria, total]) => ({
      categoria,
      total,
      porcentaje: totalPeriodo === 0 ? 0 : (total / totalPeriodo) * 100
    })).sort((a, b) => b.total - a.total)

    return NextResponse.json({ data })
  } catch (error) {
    console.error('Error category sales:', error)
    return NextResponse.json({ error: 'Error interno', code: 'SERVER_ERROR' }, { status: 500 })
  }
})
