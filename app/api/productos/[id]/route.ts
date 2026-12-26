import { NextResponse } from 'next/server'
import { ZodError } from 'zod'
import { prisma } from '@/lib/prisma/client'
import { withAuth } from '@/lib/auth/guards'
import { variantPublicSelect, variantAdminSelect } from '@/lib/prisma/selectors'
import { productSchema, productPatchSchema } from '@/lib/validations/products.schemas'
import { PERMISSIONS, requirePermission } from '@/lib/auth/permissions'
import { deleteProductImage } from '@/lib/supabase/storage'
import { toAuditJson } from '@/lib/auth/audit'

export const GET = withAuth(async (req, { params, user }) => {
  const { id } = await params
  
  const canViewCosts = PERMISSIONS.productos.ver_costos.includes(user.role)
  const variantSelect = canViewCosts ? variantAdminSelect : variantPublicSelect

  try {
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        variants: {
          select: {
            ...variantSelect,
            stock_movements: {
              take: 10,
              orderBy: { created_at: 'desc' },
              include: { user: { select: { name: true } } }
            }
          }
        }
      }
    })

    if (!product) {
      return NextResponse.json({ error: 'Producto no encontrado' }, { status: 404 })
    }

    return NextResponse.json({ data: product })
  } catch (error) {
    console.error('Error fetching product:', error)
    return NextResponse.json({ error: 'Error al obtener el producto' }, { status: 500 })
  }
})

export const PUT = withAuth(async (req, { params, user }) => {
  requirePermission(user.role, 'productos', 'editar')
  const { id } = await params

  try {
    const body = await req.json()
    // Nota: El schema de validación puede necesitar ajustes para edición parcial
    const validatedData = productSchema.parse(body)

    const existingProduct = await prisma.product.findUnique({
      where: { id },
      include: { variants: true }
    })

    if (!existingProduct) {
      return NextResponse.json({ error: 'Producto no encontrado' }, { status: 404 })
    }

    // Manejo de imágenes eliminadas
    const removedImages = existingProduct.images.filter(img => !validatedData.images.includes(img))
    for (const imgUrl of removedImages) {
      // Extraer path si es necesario. Si guardamos URLs completas, necesitamos parsearlas.
      // Asumiremos que getImagePublicUrl/uploadProductImage maneja paths de forma coherente.
      try {
        const path = imgUrl.split('/').pop() // Placeholder simple
        if (path) await deleteProductImage(path)
      } catch {
        console.warn('Failed to delete old image:', imgUrl)
      }
    }

    const result = await prisma.$transaction(async (tx) => {
      // Actualizar producto
      const updatedProduct = await tx.product.update({
        where: { id },
        data: {
          name: validatedData.name,
          slug: validatedData.slug,
          description: validatedData.description,
          spiritual_inspiration: validatedData.spiritual_inspiration,
          category: validatedData.category,
          images: validatedData.images,
          is_active: validatedData.is_active,
        },
        include: { variants: true }
      })

      // Auditoría
      await tx.auditLog.create({
        data: {
          user_id: user.id,
          user_name: user.name,
          action: 'UPDATE',
          table_name: 'products',
          record_id: id,
          old_values: toAuditJson(existingProduct),
          new_values: toAuditJson(validatedData)
        }
      })

      return updatedProduct
    })

    return NextResponse.json({ data: result })
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: 'Datos inválidos', details: error.issues }, { status: 400 })
    }
    console.error('Error updating product:', error)
    return NextResponse.json({ error: 'Error al actualizar el producto' }, { status: 500 })
  }
})

export const PATCH = withAuth(async (req, { params, user }) => {
  requirePermission(user.role, 'productos', 'editar')
  const { id } = await params

  try {
    const body = productPatchSchema.parse(await req.json())

    const result = await prisma.$transaction(async (tx) => {
      const updated = await tx.product.update({
        where: { id },
        data: body
      })

      // Si se desactiva el producto, desactivar sus variantes
      if (body.is_active === false) {
        await tx.productVariant.updateMany({
          where: { product_id: id },
          data: { is_active: false }
        })
      }

      return updated
    })

    return NextResponse.json({ data: result })
  } catch (error: unknown) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: 'Datos inválidos', details: error.issues }, { status: 400 })
    }
    return NextResponse.json({ error: 'Error al actualizar parcialmente' }, { status: 500 })
  }
})

export const DELETE = withAuth(async (req, { params, user }) => {
  requirePermission(user.role, 'productos', 'editar') // O usar 'eliminar' si existiera
  const { id } = await params

  try {
    // Soft delete
    const result = await prisma.$transaction(async (tx) => {
      const updated = await tx.product.update({
        where: { id },
        data: { is_active: false }
      })

      await tx.productVariant.updateMany({
        where: { product_id: id },
        data: { is_active: false }
      })

      await tx.auditLog.create({
        data: {
          user_id: user.id,
          user_name: user.name,
          action: 'SOFT_DELETE',
          table_name: 'products',
          record_id: id
        }
      })

      return updated
    })

    return NextResponse.json({ message: 'Producto desactivado exitosamente', data: result })
  } catch {
    return NextResponse.json({ error: 'Error al eliminar el producto' }, { status: 500 })
  }
})
