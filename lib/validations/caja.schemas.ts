import { z } from 'zod'

export const cajaAbrirSchema = z.object({
  opening_balance: z.number().int().min(0, 'El saldo inicial no puede ser negativo'),
})

export const cajaCerrarSchema = z.object({
  closing_balance: z.number().int().min(0, 'El saldo de cierre no puede ser negativo'),
  notes: z.string().max(500).optional().nullable(),
})
