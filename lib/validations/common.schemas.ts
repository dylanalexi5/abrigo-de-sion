import { z } from 'zod'

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

export const dateRangeSchema = z.object({
  from: z.string().datetime({ message: 'Fecha de inicio inválida' }),
  to: z.string().datetime({ message: 'Fecha de fin inválida' }),
})

export const colombianPhone = z
  .string()
  .regex(/^(\+57|57)?[0-9]{10}$/, 'Número de teléfono colombiano inválido')

export const copAmount = z
  .number()
  .int('El valor debe ser un número entero en COP')
  .min(0, 'El valor debe ser mayor o igual a 0')

export const skuFormat = z
  .string()
  .regex(/^ABR-[A-Z]{3}-[A-Z]{3}-[A-Z0-9]+$/, 'Formato de SKU inválido: ABR-XXX-XXX-TALLA')
