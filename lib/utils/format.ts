import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { toZonedTime } from 'date-fns-tz'

const BOGOTA_TZ = 'America/Bogota'

/**
 * Formatea número como pesos colombianos (COP)
 * Ejemplo: 1250000 -> "$ 1.250.000"
 */
export function formatCOP(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

/**
 * Formatea fecha en zona horaria America/Bogota
 */
export function formatDate(date: Date | string, formatStr: string = 'dd/MM/yyyy'): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const zonedDate = toZonedTime(d, BOGOTA_TZ)
  return format(zonedDate, formatStr, { locale: es })
}

/**
 * Formato: "dd/MM/yyyy HH:mm" en zona Bogota
 */
export function formatDateTime(date: Date | string): string {
  return formatDate(date, 'dd/MM/yyyy HH:mm')
}

export type DatePeriod = 'today' | 'week' | 'month' | 'year'

/**
 * Retorna rangos de fecha para filtros de dashboard
 */
export function getDateRange(period: DatePeriod): { from: Date, to: Date } {
  const now = toZonedTime(new Date(), BOGOTA_TZ)
  let from = new Date(now)
  let to = new Date(now)

  switch (period) {
    case 'today':
      from.setHours(0, 0, 0, 0)
      to.setHours(23, 59, 59, 999)
      break
    case 'week':
      // Lunes a Domingo
      const day = now.getDay()
      const diff = now.getDate() - day + (day === 0 ? -6 : 1)
      from.setDate(diff)
      from.setHours(0, 0, 0, 0)
      to = new Date(from)
      to.setDate(from.getDate() + 6)
      to.setHours(23, 59, 59, 999)
      break
    case 'month':
      from.setDate(1)
      from.setHours(0, 0, 0, 0)
      to = new Date(from.getFullYear(), from.getMonth() + 1, 0)
      to.setHours(23, 59, 59, 999)
      break
    case 'year':
      from = new Date(now.getFullYear(), 0, 1)
      from.setHours(0, 0, 0, 0)
      to = new Date(now.getFullYear(), 11, 31)
      to.setHours(23, 59, 59, 999)
      break
  }

  return { from, to }
}

/**
 * Formatea porcentaje
 */
export function formatPercent(value: number, decimals: number = 1): string {
  // Detecta si es decimal (< 1) o porcentaje directo
  const percentage = Math.abs(value) < 1 && value !== 0 ? value * 100 : value
  return `${percentage.toFixed(decimals)}%`
}

/**
 * Calcula margen de ganancia
 */
export function calcularMargen(salePrice: number, costPrice: number): number {
  if (salePrice === 0) return 0
  return ((salePrice - costPrice) / salePrice) * 100
}
