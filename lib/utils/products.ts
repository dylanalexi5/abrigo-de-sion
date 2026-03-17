import { ProductCategory } from '@prisma/client'
import { prisma } from '@/lib/prisma/client'

export function generateSlug(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}

export function generateSKU(category: ProductCategory, color: string, size: string): string {
  const catMap: Record<ProductCategory, string> = {
    RUANA: 'RUA',
    CHAQUETA: 'CHA',
    BUFANDA: 'BUF',
    COBIJA: 'COB',
    OTRO: 'OTR',
  }

  const catCode = catMap[category] || 'OTR'
  const colorCode = color
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .substring(0, 3)
    .toUpperCase()
  
  const sizeCode = size.toUpperCase()

  return `ABR-${catCode}-${colorCode}-${sizeCode}`
}

export async function isSKUUnique(sku: string, excludeId?: string): Promise<boolean> {
  const variant = await prisma.productVariant.findFirst({
    where: {
      sku: { equals: sku, mode: 'insensitive' },
      NOT: excludeId ? { id: excludeId } : undefined,
    },
  })
  return !variant
}

export function validateMargen(salePrice: number, costPrice: number): {
  margen: number
  isValid: boolean
  warning?: string
} {
  if (costPrice <= 0) return { margen: 100, isValid: true }
  
  const profit = salePrice - costPrice
  const margen = (profit / salePrice) * 100

  if (margen < 0) {
    return { margen, isValid: false, warning: '¡Estás vendiendo a pérdida!' }
  }
  if (margen < 10) {
    return { margen, isValid: true, warning: 'Margen muy bajo (< 10%)' }
  }

  return { margen, isValid: true }
}
