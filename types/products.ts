import { Prisma, ProductCategory } from '@prisma/client'

// Producto con variantes incluidas (para listado admin)
export type ProductWithVariants = Prisma.ProductGetPayload<{
  include: {
    variants: {
      include: { _count: { select: { sale_items: true } } }
    }
  }
}>

// Variante con producto padre (para búsqueda en POS e inventario)
export type VariantWithProduct = Prisma.ProductVariantGetPayload<{
  include: {
    product: {
      select: {
        name: true
        category: true
        images: true
        spiritual_inspiration: true
      }
    }
  }
}>

// Movimiento de stock tal como lo devuelve GET /api/inventario/movimientos
export type StockMovementWithRelations = Prisma.StockMovementGetPayload<{
  include: {
    variant: { include: { product: { select: { name: true } } } }
    user: { select: { name: true } }
  }
}>

// Para el formulario de creación/edición
export interface ProductFormData {
  name: string
  slug: string               // auto-generado desde name, editable
  description?: string
  spiritual_inspiration?: string
  category: ProductCategory
  images: string[]           // URLs de Supabase Storage
  is_active: boolean
}

export interface VariantFormData {
  size: string
  color: string
  sku: string                // auto-generado, editable manualmente
  sale_price: number         // COP entero
  cost_price: number         // COP entero — solo visible si ADMIN/SUPERADMIN
  stock: number
  min_stock: number
  is_active: boolean
}
