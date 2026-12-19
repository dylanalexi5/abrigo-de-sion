import { z } from 'zod'

export const checkoutSchema = z.object({
  items: z
    .array(
      z.object({
        variantId: z.string().uuid('Variante inválida'),
        quantity: z.number().int('La cantidad debe ser un número entero').min(1, 'La cantidad mínima es 1'),
      })
    )
    .min(1, 'El carrito está vacío'),
  customerId: z.string().uuid().optional().nullable(),
  paymentMethod: z.enum(['EFECTIVO', 'NEQUI', 'BANCOLOMBIA', 'TRANSFERENCIA', 'MIXTO']),
  discountAmount: z.number().int().min(0, 'El descuento no puede ser negativo').optional().default(0),
  discountReason: z.string().max(200).optional().nullable(),
  notes: z.string().max(500).optional().nullable(),
})

export type CheckoutInput = z.infer<typeof checkoutSchema>
