import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma/client'
import { withAuth } from '@/lib/auth/guards'
import { getDateRange, type DatePeriod } from '@/lib/utils/format'
import { subDays } from 'date-fns'

export const GET = withAuth(async (req, { user }) => {
  if (!['SUPERADMIN', 'ADMIN'].includes(user.role)) {
    return NextResponse.json({ error: 'No autorizado', code: 'UNAUTHORIZED' }, { status: 403 })
  }

  const { searchParams } = new URL(req.url)
  const periodo = (searchParams.get('periodo') as DatePeriod | null) || 'month'
  const tipo = searchParams.get('tipo') || 'top'
  const { from, to } = getDateRange(periodo)

  try {
    if (tipo === 'top') {
      const topItems = await prisma.saleItem.groupBy({
        by: ['variant_id'],
        where: {
          sale: {
            created_at: { gte: from, lte: to },
            status: 'COMPLETADA'
          }
        },
        _sum: { quantity: true, subtotal: true },
        orderBy: { _sum: { quantity: 'desc' } },
        take: 5
      })

      const variants = await prisma.productVariant.findMany({
        where: { id: { in: topItems.map(i => i.variant_id) } },
        include: { product: true }
      })

      const data = topItems.map(item => {
        const v = variants.find(v => v.id === item.variant_id)
        return {
          variantId: item.variant_id,
          sku: v?.sku || 'N/A',
          productoNombre: v?.product.name || 'Desconocido',
          categoria: v?.product.category || 'N/A',
          unidadesVendidas: item._sum.quantity || 0,
          totalVendido: item._sum.subtotal || 0,
          stock: v?.stock || 0
        }
      })

      return NextResponse.json({ data })
    } else {
      // Productos 'dormidos' (0 ventas en 30 días, con stock)
      const limitDate = subDays(new Date(), 30)
      
      const soldVariantIds = await prisma.saleItem.groupBy({
        by: ['variant_id'],
        where: {
          sale: { created_at: { gte: limitDate }, status: 'COMPLETADA' }
        }
      })

      const dormidos = await prisma.productVariant.findMany({
        where: {
          id: { notIn: soldVariantIds.map(i => i.variant_id) },
          stock: { gt: 0 },
          is_active: true
        },
        include: { product: true },
        take: 10
      })

      const data = dormidos.map(v => ({
        variantId: v.id,
        sku: v.sku,
        productoNombre: v.product.name,
        categoria: v.product.category,
        unidadesVendidas: 0,
        totalVendido: 0,
        stock: v.stock
      }))

      return NextResponse.json({ data })
    }
  } catch (error) {
    console.error('Error top products:', error)
    return NextResponse.json({ error: 'Error interno', code: 'SERVER_ERROR' }, { status: 500 })
  }
})
