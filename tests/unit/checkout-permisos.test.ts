/**
 * El checkout solo lo pueden usar los roles con permiso ventas.crear
 * (SUPERADMIN, ADMIN, VENDEDOR), y rechaza cuerpos inválidos antes de tocar
 * la base de datos.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

const getSession = vi.fn()
const findFirst = vi.fn()

vi.mock('@/lib/auth/session', () => ({ getSession }))
vi.mock('@/lib/auth/audit', () => ({ logAudit: vi.fn() }))
vi.mock('@/lib/prisma/client', () => ({
  prisma: { cashRegister: { findFirst }, $transaction: vi.fn() },
}))

const { POST } = await import('@/app/api/pos/checkout/route')

const ITEM_VALIDO = { variantId: '11111111-1111-4111-8111-111111111111', quantity: 1 }

function pedido(body: unknown) {
  return POST(
    new Request('http://localhost/api/pos/checkout', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
    { params: Promise.resolve({}) },
  )
}

function sesionCon(role: string) {
  getSession.mockResolvedValue({ id: 'u1', name: 'U', email: 'u@x.co', role })
}

describe('POST /api/pos/checkout', () => {
  beforeEach(() => {
    getSession.mockReset()
    findFirst.mockReset()
    findFirst.mockResolvedValue(null) // sin caja abierta: si la validación pasa, responde 400 CASH_REGISTER_CLOSED
  })

  it('sin sesión responde 401', async () => {
    getSession.mockResolvedValue(null)

    const res = await pedido({ items: [ITEM_VALIDO], paymentMethod: 'EFECTIVO' })

    expect(res.status).toBe(401)
  })

  it('BODEGA no puede vender', async () => {
    sesionCon('BODEGA')

    const res = await pedido({ items: [ITEM_VALIDO], paymentMethod: 'EFECTIVO' })

    expect(res.status).toBe(403)
  })

  it.each([
    ['un descuento negativo', { items: [ITEM_VALIDO], paymentMethod: 'EFECTIVO', discountAmount: -5000 }],
    ['un método de pago que no existe', { items: [ITEM_VALIDO], paymentMethod: 'BITCOIN' }],
    ['cantidad cero', { items: [{ ...ITEM_VALIDO, quantity: 0 }], paymentMethod: 'EFECTIVO' }],
    ['cantidad con decimales', { items: [{ ...ITEM_VALIDO, quantity: 1.5 }], paymentMethod: 'EFECTIVO' }],
  ])('rechaza %s con 400 sin consultar la caja', async (_caso, body) => {
    sesionCon('VENDEDOR')

    const res = await pedido(body)

    expect(res.status).toBe(400)
    expect(findFirst).not.toHaveBeenCalled()
  })

  it('un pedido válido de un VENDEDOR pasa la validación', async () => {
    sesionCon('VENDEDOR')

    const res = await pedido({ items: [ITEM_VALIDO], paymentMethod: 'EFECTIVO' })

    expect(res.status).toBe(400)
    expect((await res.json()).code).toBe('CASH_REGISTER_CLOSED')
  })
})
