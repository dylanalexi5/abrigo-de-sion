import { describe, expect, it } from 'vitest'
import {
  productPatchSchema,
  variantPatchBodegaSchema,
  variantPatchSchema,
} from '@/lib/validations/products.schemas'

describe('PATCH de productos y variantes', () => {
  it('acepta un cambio parcial válido de producto', () => {
    expect(productPatchSchema.parse({ is_active: false })).toEqual({ is_active: false })
  })

  it('rechaza campos que no se pueden editar en un producto', () => {
    expect(productPatchSchema.safeParse({ id: 'otro', created_at: '2020-01-01' }).success).toBe(false)
    expect(productPatchSchema.safeParse({ variants: [] }).success).toBe(false)
  })

  it('BODEGA solo puede cambiar stock y stock mínimo', () => {
    expect(variantPatchBodegaSchema.parse({ stock: 4 })).toEqual({ stock: 4 })
    expect(variantPatchBodegaSchema.safeParse({ cost_price: 1 }).success).toBe(false)
    expect(variantPatchBodegaSchema.safeParse({ sku: 'ABR-RUA-AZM-M' }).success).toBe(false)
  })

  it('un admin puede cambiar precios pero no el producto al que pertenece la variante', () => {
    expect(variantPatchSchema.parse({ sale_price: 50000 })).toEqual({ sale_price: 50000 })
    expect(variantPatchSchema.safeParse({ product_id: 'otro' }).success).toBe(false)
    expect(variantPatchSchema.safeParse({ stock: -1 }).success).toBe(false)
  })
})

describe('PATCH no rellena con valores por defecto', () => {
  it('no reactiva un producto ni cambia el stock mínimo sin pedirlo', () => {
    expect(productPatchSchema.parse({ name: 'Ruana azul' })).toEqual({ name: 'Ruana azul' })
    expect(variantPatchSchema.parse({ stock: 2 })).toEqual({ stock: 2 })
  })
})
