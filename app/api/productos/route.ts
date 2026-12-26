import { NextResponse } from 'next/server'
import { ZodError } from 'zod'
import type { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma/client'
import { withAuth } from '@/lib/auth/guards'
import { variantPublicSelect, variantAdminSelect } from '@/lib/prisma/selectors'
import { productSchema, productFiltersSchema } from '@/lib/validations/products.schemas'
import { PERMISSIONS, requirePermission } from '@/lib/auth/permissions'
import { toAuditJson } from '@/lib/auth/audit'

export const GET = withAuth(async (req, { user }) => {
  const { searchParams } = new URL(req.url)
  
  // Validar filtros
  const query = productFiltersSchema.parse({
    search: searchParams.get('search') || undefined,
    category: searchParams.get('category') || undefined,
    is_active: searchParams.get('is_active') === 'true' ? true : 
               searchParams.get('is_active') === 'false' ? false : undefined,
    stock_status: searchParams.get('stock_status') || 'all',
    page: Number(searchParams.get('page')) || 1,
    limit: Number(searchParams.get('limit')) || 20,
    sort: searchParams.get('sort') || 'created_at',
    order: searchParams.get('order') || 'desc',
  })

  const skip = (query.page - 1) * query.limit

  // Selector según rol
  const canViewCosts = PERMISSIONS.productos.ver_costos.includes(user.role)
  const variantSelect = canViewCosts ? variantAdminSelect : variantPublicSelect

  // Construir clausula where
  const where: Prisma.ProductWhereInput = {
    is_active: query.is_active,
  }

  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: 'insensitive' } },
      { slug: { contains: query.search, mode: 'insensitive' } },
      { variants: { some: { sku: { contains: query.search, mode: 'insensitive' } } } }
    ]
  }

  if (query.category) {
    where.category = query.category
  }

  // Filtro de stock (necesita subconsulta o post-filtro si es muy complejo)
  if (query.stock_status !== 'all') {
    if (query.stock_status === 'out') {
      where.variants = { some: { stock: 0 } }
    } else if (query.stock_status === 'low') {
      where.variants = { some: { stock: { lte: prisma.productVariant.fields.min_stock } } }
    }
    // Nota: Prisma no soporta comparar dos campos directamente en 'where' sin un raw query 
    // o usando preview features. Usaremos una aproximación simple.
  }

  try {
    const [products, total, stats] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          variants: {
            where: query.is_active === undefined ? undefined : { is_active: query.is_active },
            select: variantSelect
          },
          _count: { select: { variants: true } }
        },
        orderBy: query.sort === 'stock' ? undefined : { [query.sort]: query.order },
        skip,
        take: query.limit,
      }),
      prisma.product.count({ where }),
      prisma.$transaction([
        prisma.product.count(),
        prisma.product.count({ where: { is_active: true } }),
        prisma.productVariant.count({ where: { stock: { lte: 3 } } }), // Stock critico aproximado
        prisma.productVariant.aggregate({ _sum: { stock: true } })
      ])
    ])

    return NextResponse.json({
      data: products,
      total,
      page: query.page,
      totalPages: Math.ceil(total / query.limit),
      stats: {
        totalProductos: stats[0],
        productosActivos: stats[1],
        stockCritico: stats[2],
        totalUnidades: stats[3]._sum.stock || 0
      }
    })
  } catch (error) {
    console.error('Error fetching products:', error)
    return NextResponse.json({ error: 'Error al obtener productos' }, { status: 500 })
  }
})

export const POST = withAuth(async (req, { user }) => {
  requirePermission(user.role, 'productos', 'crear')
  
  try {
    const body = await req.json()
    const validatedData = productSchema.parse(body)

    // Verificar unicidad de slug
    const existingSlug = await prisma.product.findUnique({
      where: { slug: validatedData.slug }
    })
    if (existingSlug) {
      return NextResponse.json({ error: 'El slug ya existe' }, { status: 400 })
    }

    // Verificar unicidad de SKUs
    const skus = validatedData.variants.map(v => v.sku)
    const existingSkus = await prisma.productVariant.findMany({
      where: { sku: { in: skus } }
    })
    if (existingSkus.length > 0) {
      return NextResponse.json({ 
        error: `Los siguientes SKUs ya existen: ${existingSkus.map(s => s.sku).join(', ')}` 
      }, { status: 400 })
    }

    const result = await prisma.$transaction(async (tx) => {
      // 1. Crear producto
      const product = await tx.product.create({
        data: {
          name: validatedData.name,
          slug: validatedData.slug,
          description: validatedData.description,
          spiritual_inspiration: validatedData.spiritual_inspiration,
          category: validatedData.category,
          images: validatedData.images,
          is_active: validatedData.is_active,
          variants: {
            create: validatedData.variants.map(v => ({
              size: v.size,
              color: v.color,
              sku: v.sku,
              sale_price: v.sale_price,
              cost_price: v.cost_price,
              stock: v.stock,
              min_stock: v.min_stock,
              is_active: v.is_active,
            }))
          }
        },
        include: { variants: true }
      })

      // 2. Crear Movimientos de Stock Inicial
      for (const variant of product.variants) {
        if (variant.stock > 0) {
          await tx.stockMovement.create({
            data: {
              variant_id: variant.id,
              type: 'COMPRA',
              quantity_change: variant.stock,
              quantity_before: 0,
              quantity_after: variant.stock,
              reason: 'Stock inicial',
              created_by: user.id
            }
          })
        }
      }

      // 3. Audit Log
      await tx.auditLog.create({
        data: {
          user_id: user.id,
          user_name: user.name,
          action: 'CREATE',
          table_name: 'products',
          record_id: product.id,
          new_values: toAuditJson(validatedData)
        }
      })

      return product
    })

    return NextResponse.json({ data: result }, { status: 201 })
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: 'Datos inválidos', details: error.issues }, { status: 400 })
    }
    console.error('Error creating product:', error)
    return NextResponse.json({ error: 'Error al crear producto' }, { status: 500 })
  }
})
