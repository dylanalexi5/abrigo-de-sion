import { z } from 'zod'
import { ProductCategory } from '@prisma/client'

// Esquema de variante
export const variantSchema = z.object({
  size: z.string().min(1, 'Talla requerida').max(10),
  color: z.string().min(1, 'Color requerido').max(50),
  sku: z.string()
    .regex(/^ABR-[A-Z]{3}-[A-Z]{3}-[A-Z0-9]+$/,
      'Formato inválido. Ejemplo: ABR-RUA-AZM-M'),
  sale_price: z.number().int().min(1000,
    'Precio mínimo $1.000 COP'),
  cost_price: z.number().int().min(0),
  stock: z.number().int().min(0),
  min_stock: z.number().int().min(0).default(3),
  is_active: z.boolean().default(true),
})

// Esquema de producto con al menos 1 variante
export const productSchema = z.object({
  name: z.string().min(3, 'Mínimo 3 caracteres').max(100),
  slug: z.string()
    .min(3).max(100)
    .regex(/^[a-z0-9-]+$/, 'Solo minúsculas, números y guiones'),
  description: z.string().max(500).optional().nullable(),
  spiritual_inspiration: z.string().max(300).optional().nullable(),
  category: z.nativeEnum(ProductCategory),
  images: z.array(z.string().url()).max(5,
    'Máximo 5 imágenes'),
  is_active: z.boolean().default(true),
  variants: z.array(variantSchema)
    .min(1, 'Agrega al menos una variante'),
})

// Valores del formulario (antes de aplicar defaults) y payload ya validado
export type ProductFormValues = z.input<typeof productSchema>
export type ProductPayload = z.output<typeof productSchema>

export const productUpdateSchema = productSchema.partial()
  .extend({ id: z.string().uuid() })

// PATCH parciales: solo los campos que se pueden cambiar sueltos. `.strict()`
// rechaza cualquier otro campo (id, created_at, product_id...) en vez de
// pasarlo a Prisma. Los defaults se quitan a propósito: en un PATCH, un campo
// que no viene no se toca (si no, `is_active` volvería a true sin pedirlo).
export const productPatchSchema = productSchema
  .omit({ variants: true })
  .extend({ is_active: z.boolean() })
  .partial()
  .strict()

export const variantPatchSchema = variantSchema
  .extend({ min_stock: z.number().int().min(0), is_active: z.boolean() })
  .partial()
  .strict()

// BODEGA solo maneja inventario: no puede tocar precios, SKU, talla ni color.
export const variantPatchBodegaSchema = variantPatchSchema
  .pick({ stock: true, min_stock: true })

// Esquema para ajuste de stock manual
export const stockAdjustmentSchema = z.object({
  variant_id: z.string().uuid(),
  quantity_change: z.number().int()
    .refine(n => n !== 0, 'El ajuste no puede ser cero'),
  reason: z.string()
    .min(5, 'Describe el motivo del ajuste')
    .max(200),
})

// Esquema para filtros del listado
export const productFiltersSchema = z.object({
  search: z.string().optional(),
  category: z.nativeEnum(ProductCategory).optional(),
  is_active: z.boolean().optional(),
  stock_status: z.enum(['all', 'low', 'out', 'ok']).default('all'),
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20),
  sort: z.enum(['name', 'created_at', 'stock', 'sale_price'])
    .default('created_at'),
  order: z.enum(['asc', 'desc']).default('desc'),
})
