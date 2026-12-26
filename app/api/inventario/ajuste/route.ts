import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma/client'
import { withAuth } from '@/lib/auth/guards'
import { stockAdjustmentSchema } from '@/lib/validations/products.schemas'

export const POST = withAuth(async (req, { user }) => {
  const canAdjust = ['SUPERADMIN', 'ADMIN', 'BODEGA'].includes(user.role)
  if (!canAdjust) return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 })

  try {
    const body = await req.json()
    const validatedData = stockAdjustmentSchema.parse(body)

    const result = await prisma.$transaction(async (tx) => {
      // 1. Obtener variante con bloqueo
      const variant = await tx.productVariant.findUnique({
        where: { id: validatedData.variant_id }
      })

      if (!variant) throw new Error('Variante no encontrada')

      const quantity_before = variant.stock
      const quantity_after = quantity_before + validatedData.quantity_change

      if (quantity_after < 0) {
        throw new Error('El ajuste resultaría en stock negativo')
      }

      // 2. Actualizar stock
      const updatedVariant = await tx.productVariant.update({
        where: { id: validatedData.variant_id },
        data: { stock: quantity_after },
        include: { product: { select: { name: true } } }
      })

      // 3. Crear Movimiento
      const movement = await tx.stockMovement.create({
        data: {
          variant_id: validatedData.variant_id,
          type: 'AJUSTE_MANUAL',
          quantity_change: validatedData.quantity_change,
          quantity_before,
          quantity_after,
          reason: validatedData.reason,
          created_by: user.id
        }
      })

      // 4. Alerta de stock bajo si aplica
      if (quantity_after <= variant.min_stock) {
        const existingAlert = await tx.systemAlert.findFirst({
          where: {
            type: 'STOCK_BAJO',
            reference_id: validatedData.variant_id,
            is_read: false
          }
        })

        if (!existingAlert) {
          await tx.systemAlert.create({
            data: {
              type: 'STOCK_BAJO',
              title: `Stock bajo: ${updatedVariant.product.name}`,
              message: `La variante ${variant.color}/${variant.size} tiene ${quantity_after} unidades.`,
              reference_id: validatedData.variant_id
            }
          })
        }
      }

      // 5. Audit Log
      await tx.auditLog.create({
        data: {
          user_id: user.id,
          user_name: user.name,
          action: 'STOCK_ADJUSTMENT',
          table_name: 'product_variants',
          record_id: validatedData.variant_id,
          new_values: { adjustment: validatedData.quantity_change, reason: validatedData.reason }
        }
      })

      return { variant: updatedVariant, movement }
    })

    return NextResponse.json({ data: result })
  } catch (error) {
    const message = error instanceof Error ? error.message : ''
    return NextResponse.json({ error: message || 'Error en el ajuste de stock' }, { status: 400 })
  }
})
