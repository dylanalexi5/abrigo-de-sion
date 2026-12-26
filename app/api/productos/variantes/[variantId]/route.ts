import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma/client'
import { withAuth } from '@/lib/auth/guards'
import { ZodError } from 'zod'
import {
  variantSchema,
  variantPatchSchema,
  variantPatchBodegaSchema,
} from '@/lib/validations/products.schemas'
import { requirePermission } from '@/lib/auth/permissions'
import { toAuditJson } from '@/lib/auth/audit'

export const PUT = withAuth(async (req, { params, user }) => {
  requirePermission(user.role, 'productos', 'editar')
  const { variantId } = await params

  try {
    const body = await req.json()
    const validatedData = variantSchema.parse(body)

    const existing = await prisma.productVariant.findUnique({
      where: { id: variantId }
    })

    if (!existing) {
      return NextResponse.json({ error: 'Variante no encontrada' }, { status: 404 })
    }

    const updated = await prisma.$transaction(async (tx) => {
      const result = await tx.productVariant.update({
        where: { id: variantId },
        data: validatedData
      })

      await tx.auditLog.create({
        data: {
          user_id: user.id,
          user_name: user.name,
          action: 'UPDATE_VARIANT',
          table_name: 'product_variants',
          record_id: variantId,
          old_values: toAuditJson(existing),
          new_values: toAuditJson(validatedData)
        }
      })

      return result
    })

    return NextResponse.json({ data: updated })
  } catch {
    return NextResponse.json({ error: 'Error al actualizar la variante' }, { status: 500 })
  }
})

export const PATCH = withAuth(async (req, { params, user }) => {
  const { variantId } = await params
  // BODEGA también puede hacer PATCH para stock
  const canEdit = ['SUPERADMIN', 'ADMIN', 'BODEGA'].includes(user.role)
  if (!canEdit) return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 })

  try {
    const schema = user.role === 'BODEGA' ? variantPatchBodegaSchema : variantPatchSchema
    const body = schema.parse(await req.json())
    const updated = await prisma.productVariant.update({
      where: { id: variantId },
      data: body
    })
    return NextResponse.json({ data: updated })
  } catch (error: unknown) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: 'Datos inválidos', details: error.issues }, { status: 400 })
    }
    return NextResponse.json({ error: 'Error en actualización parcial de variante' }, { status: 500 })
  }
})

export const DELETE = withAuth(async (req, { params, user }) => {
  requirePermission(user.role, 'productos', 'editar')
  const { variantId } = await params

  try {
    const result = await prisma.productVariant.update({
      where: { id: variantId },
      data: { is_active: false }
    })
    return NextResponse.json({ message: 'Variante desactivada', data: result })
  } catch {
    return NextResponse.json({ error: 'Error al desactivar la variante' }, { status: 500 })
  }
})
