import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma/client'
import { withAuth } from '@/lib/auth/guards'
import { Prisma, StockMovementType } from '@prisma/client'

export const GET = withAuth(async (req, { user }) => {
  const canView = ['SUPERADMIN', 'ADMIN', 'BODEGA'].includes(user.role)
  if (!canView) return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 })

  const { searchParams } = new URL(req.url)
  const variantId = searchParams.get('variantId')
  const type = searchParams.get('type') as StockMovementType | null
  const from = searchParams.get('from')
  const to = searchParams.get('to')
  const page = Number(searchParams.get('page')) || 1
  const limit = Number(searchParams.get('limit')) || 20

  const skip = (page - 1) * limit

  const where: Prisma.StockMovementWhereInput = {}
  if (variantId) where.variant_id = variantId
  if (type) where.type = type
  if (from || to) {
    const createdAt: Prisma.DateTimeFilter = {}
    if (from) createdAt.gte = new Date(from)
    if (to) createdAt.lte = new Date(to)
    where.created_at = createdAt
  }

  try {
    const [movements, total] = await Promise.all([
      prisma.stockMovement.findMany({
        where,
        include: {
          variant: {
            include: { product: { select: { name: true } } }
          },
          user: { select: { name: true } }
        },
        orderBy: { created_at: 'desc' },
        skip,
        take: limit
      }),
      prisma.stockMovement.count({ where })
    ])

    return NextResponse.json({
      data: movements,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    })
  } catch {
    return NextResponse.json({ error: 'Error al obtener movimientos' }, { status: 500 })
  }
})
