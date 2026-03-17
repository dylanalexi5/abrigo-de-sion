import { Prisma } from '@prisma/client'

// Selector público (VENDEDOR): sin precios de costo ni márgenes de ganancia
export const variantPublicSelect = {
    id: true,
    product_id: true,
    size: true,
    color: true,
    sku: true,
    sale_price: true,
    // cost_price: OMITIDO INTENCIONALMENTE
    stock: true,
    min_stock: true,
    is_active: true,
    product: {
        select: {
            name: true,
            category: true,
            images: true,
            spiritual_inspiration: true,
        }
    }
} satisfies Prisma.ProductVariantSelect

// Selector admin (SUPERADMIN, ADMIN, BODEGA): con costos incluidos
export const variantAdminSelect = {
    ...variantPublicSelect,
    cost_price: true,
} satisfies Prisma.ProductVariantSelect

// Selector para sale items sin costo (para respuesta al VENDEDOR)
export const saleItemPublicSelect = {
    id: true,
    sale_id: true,
    variant_id: true,
    quantity: true,
    unit_price: true,
    // unit_cost: OMITIDO INTENCIONALMENTE
    discount_percent: true,
    subtotal: true,
    variant: { select: variantPublicSelect }
} satisfies Prisma.SaleItemSelect
