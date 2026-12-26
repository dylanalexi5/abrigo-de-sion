import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma/client'
import { withAuth } from '@/lib/auth/guards'
import { variantSchema } from '@/lib/validations/products.schemas'
import { requirePermission } from '@/lib/auth/permissions'
import { toAuditJson } from '@/lib/auth/audit'

export const POST = withAuth(async (req, { params, user }) => {
  requirePermission(user.role, 'productos', 'editar')
  const { id } = await params

  try {
    const body = await req.json()
    const validatedData = variantSchema.parse(body)

    // Verificar si SKU ya existe
    const existingSku = await prisma.productVariant.findUnique({
      where: { sku: validatedData.sku }
    })
    if (existingSku) {
      return NextResponse.json({ error: 'El SKU ya existe' }, { status: 400 })
    }

    const result = await prisma.$transaction(async (tx) => {
      const variant = await tx.productVariant.create({
        data: {
          ...validatedData,
          product_id: id
        }
      })

      if (variant.stock > 0) {
        await tx.stockMovement.create({
          data: {
            variant_id: variant.id,
            type: 'COMPRA',
            quantity_change: variant.stock,
            quantity_before: 0,
            quantity_after: variant.stock,
            reason: 'Stock inicial de nueva variante',
            created_by: user.id
          }
        })
      }

      await tx.auditLog.create({
        data: {
          user_id: user.id,
          user_name: user.name,
          action: 'CREATE_VARIANT',
          table_name: 'product_variants',
          record_id: variant.id,
          new_values: toAuditJson(validatedData)
        }
      })

      return variant
    })

    return NextResponse.json({ data: result }, { status: 201 })
  } catch (error) {
    console.error('Error creating variant:', error)
    return NextResponse.json({ error: 'Error al crear la variante' }, { status: 500 })
  }
})
