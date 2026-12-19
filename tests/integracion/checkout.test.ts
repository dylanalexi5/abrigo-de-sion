/**
 * Checkout contra un PostgreSQL real (la ruta usa Prisma de verdad).
 *
 * Necesita TEST_DATABASE_URL apuntando a una base de datos desechable con el
 * esquema de Prisma aplicado (`npx prisma db push`). Sin esa variable, se salta.
 * Crea sus propios datos y los borra al terminar.
 */
import { format } from 'date-fns'
import { toZonedTime } from 'date-fns-tz'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

const URL = process.env.TEST_DATABASE_URL
if (URL) process.env.DATABASE_URL = URL

const VENDEDOR = { id: 'a0000000-0000-4000-8000-000000000001', name: 'Vendedor Test', email: 'vtest@x.co', role: 'VENDEDOR' }
const VARIANTE = 'a0000000-0000-4000-8000-0000000000aa'
const PRODUCTO = 'a0000000-0000-4000-8000-0000000000bb'

vi.mock('@/lib/auth/session', () => ({ getSession: async () => VENDEDOR }))

describe.skipIf(!URL)('POST /api/pos/checkout con base de datos real', async () => {
  const { prisma } = await import('@/lib/prisma/client')
  const { POST } = await import('@/app/api/pos/checkout/route')

  const hoy = new Date(format(toZonedTime(new Date(), 'America/Bogota'), 'yyyy-MM-dd'))

  function vender(body: object) {
    return POST(
      new Request('http://localhost/api/pos/checkout', { method: 'POST', body: JSON.stringify(body) }),
      { params: Promise.resolve({}) },
    )
  }

  async function limpiar() {
    await prisma.auditLog.deleteMany({ where: { user_id: VENDEDOR.id } })
    await prisma.saleItem.deleteMany({ where: { variant_id: VARIANTE } })
    await prisma.sale.deleteMany({ where: { seller_id: VENDEDOR.id } })
    await prisma.stockMovement.deleteMany({ where: { variant_id: VARIANTE } })
    await prisma.cashRegister.deleteMany({ where: { opened_by: VENDEDOR.id } })
    await prisma.productVariant.deleteMany({ where: { id: VARIANTE } })
    await prisma.product.deleteMany({ where: { id: PRODUCTO } })
    await prisma.user.deleteMany({ where: { id: VENDEDOR.id } })
  }

  beforeAll(async () => {
    await limpiar()
    await prisma.user.create({
      data: { id: VENDEDOR.id, email: VENDEDOR.email, name: VENDEDOR.name, password_hash: 'x', role: 'VENDEDOR' },
    })
    await prisma.cashRegister.create({ data: { date: hoy, opened_by: VENDEDOR.id, opening_balance: 50000 } })
    await prisma.product.create({
      data: { id: PRODUCTO, name: 'Ruana Test', slug: 'ruana-test-checkout', category: 'RUANA' },
    })
  })

  afterAll(async () => {
    await limpiar()
    await prisma.$disconnect()
  })

  beforeEach(async () => {
    await prisma.saleItem.deleteMany({ where: { variant_id: VARIANTE } })
    await prisma.sale.deleteMany({ where: { seller_id: VENDEDOR.id } })
    await prisma.stockMovement.deleteMany({ where: { variant_id: VARIANTE } })
    await prisma.cashRegister.updateMany({ where: { opened_by: VENDEDOR.id }, data: { total_cash_sales: 0 } })
    await prisma.productVariant.upsert({
      where: { id: VARIANTE },
      create: {
        id: VARIANTE, product_id: PRODUCTO, size: 'M', color: 'Crudo', sku: 'TEST-RUANA-M',
        sale_price: 85000, cost_price: 40000, stock: 1,
      },
      update: { stock: 1 },
    })
  })

  it('cinco ventas simultáneas sobre stock 1 venden una sola unidad', async () => {
    const respuestas = await Promise.all(
      Array.from({ length: 5 }, () =>
        vender({ items: [{ variantId: VARIANTE, quantity: 1 }], paymentMethod: 'EFECTIVO' }),
      ),
    )

    const estados = respuestas.map(r => r.status).sort()
    expect(estados).toEqual([200, 400, 400, 400, 400])
    const variante = await prisma.productVariant.findUniqueOrThrow({ where: { id: VARIANTE } })
    expect(variante.stock).toBe(0)
    expect(await prisma.sale.count({ where: { seller_id: VENDEDOR.id } })).toBe(1)
  })

  it('un descuento mayor que el total no crea la venta ni toca el stock', async () => {
    const res = await vender({
      items: [{ variantId: VARIANTE, quantity: 1 }],
      paymentMethod: 'EFECTIVO',
      discountAmount: 90000,
    })

    expect(res.status).toBe(400)
    expect((await res.json()).code).toBe('VENTA_INVALIDA')
    const variante = await prisma.productVariant.findUniqueOrThrow({ where: { id: VARIANTE } })
    expect(variante.stock).toBe(1)
    expect(await prisma.sale.count({ where: { seller_id: VENDEDOR.id } })).toBe(0)
  })

  it('una venta válida descuenta stock y suma al efectivo de la caja', async () => {
    const res = await vender({
      items: [{ variantId: VARIANTE, quantity: 1 }],
      paymentMethod: 'EFECTIVO',
      discountAmount: 8500,
    })

    expect(res.status).toBe(200)
    const { data } = await res.json()
    expect(data.total_amount).toBe(76500)
    const caja = await prisma.cashRegister.findFirstOrThrow({ where: { opened_by: VENDEDOR.id } })
    expect(caja.total_cash_sales).toBe(76500)
  })
})
