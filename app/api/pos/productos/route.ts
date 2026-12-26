import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma/client'
import { withAuth } from '@/lib/auth/guards'
import type { ProductCategory } from '@prisma/client'

export const GET = withAuth(async (req) => {
  const { searchParams } = new URL(req.url)
  const q = searchParams.get('q')?.toLowerCase() || ''
  const category = searchParams.get('category')
  
  try {
    const variants = await prisma.productVariant.findMany({
      where: {
        is_active: true,
        product: {
          is_active: true,
          ...(category ? { category: category as ProductCategory } : {})
        },
        OR: q ? [
          { sku: { contains: q, mode: 'insensitive' } },
          { product: { name: { contains: q, mode: 'insensitive' } } }
        ] : undefined
      },
      include: {
        product: {
          select: {
            name: true,
            category: true,
            images: true
          }
        }
      },
      orderBy: { product: { name: 'asc' } },
      take: 50 // Limite razonable para POS
    })

    return NextResponse.json({ data: variants })
  } catch (error) {
    console.error('POS Search Error:', error)
    return NextResponse.json({ 
      error: 'Error al buscar productos', 
      code: 'SERVER_ERROR' 
    }, { status: 500 })
  }
})
