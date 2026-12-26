import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma/client'
import { withAuth } from '@/lib/auth/guards'
import type { Prisma, ProductCategory } from '@prisma/client'
import { variantPublicSelect, variantAdminSelect } from '@/lib/prisma/selectors'

export const GET = withAuth(async (req, { user }) => {
  const { searchParams } = new URL(req.url)
  const q = searchParams.get('q')
  const slug = searchParams.get('slug')
  const category = searchParams.get('category')
  const includeInactive = searchParams.get('includeInactive') === 'true'

  if (!q && !slug && !category) {
    return NextResponse.json({ data: { products: [], sales: [], customers: [] } })
  }

  try {
    const canViewCosts = ['SUPERADMIN', 'ADMIN', 'BODEGA'].includes(user.role)
    const canSeeInactive = ['SUPERADMIN', 'ADMIN'].includes(user.role)
    const variantSelect = canViewCosts ? variantAdminSelect : variantPublicSelect

    const productWhere: Prisma.ProductWhereInput = {}
    
    if (q) {
      productWhere.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
        { variants: { some: { sku: { contains: q, mode: 'insensitive' } } } }
      ]
    }

    if (slug) productWhere.slug = slug
    if (category) productWhere.category = category as ProductCategory
    if (!includeInactive || !canSeeInactive) {
      productWhere.is_active = true
    }

    const [products, sales, customers] = await Promise.all([
      prisma.product.findMany({
        where: productWhere,
        include: { 
          variants: { 
            where: (!includeInactive || !canSeeInactive) ? { is_active: true } : undefined,
            select: variantSelect 
          } 
        },
        take: 10
      }),
      q ? prisma.sale.findMany({
        where: { invoice_number: { contains: q, mode: 'insensitive' } },
        select: {
          id: true,
          invoice_number: true,
          total_amount: true,
          status: true,
          created_at: true,
          customer: { select: { name: true } }
        },
        take: 5
      }) : Promise.resolve([]),
      q ? prisma.customer.findMany({
        where: { name: { contains: q, mode: 'insensitive' } },
        take: 5
      }) : Promise.resolve([])
    ])

    return NextResponse.json({
      data: { products, sales, customers }
    })
  } catch (error) {
    console.error('Search error:', error)
    return NextResponse.json({ error: 'Error en la búsqueda' }, { status: 500 })
  }
})
