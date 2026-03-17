export * from './auth'

import type { Prisma } from '@prisma/client'

export type ProductWithVariants = Prisma.ProductGetPayload<{
  include: { variants: true }
}>

export type SaleWithItems = Prisma.SaleGetPayload<{
  include: { items: { include: { variant: { include: { product: true } } } }, seller: true, customer: true }
}>

export type PurchaseWithItems = Prisma.PurchaseGetPayload<{
  include: { items: { include: { variant: true } }, supplier: true, buyer: true }
}>

export type VariantWithProduct = Prisma.ProductVariantGetPayload<{
  include: { product: true }
}>
