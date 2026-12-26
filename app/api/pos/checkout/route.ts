import { NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma/client'
import { withAuth } from '@/lib/auth/guards'
import { logAudit } from '@/lib/auth/audit'
import { format } from 'date-fns'
import { toZonedTime } from 'date-fns-tz'
import { checkoutSchema } from '@/lib/validations/pos.schemas'

const BOGOTA_TZ = 'America/Bogota'

/** Error de negocio (stock, producto inactivo, descuento): se responde con 400, no 500. */
class VentaInvalidaError extends Error {}

/** true si el error es la violación del @unique de invoice_number (Prisma P2002). */
function esColisionDeFactura(err: unknown): boolean {
  if (typeof err !== 'object' || err === null) return false
  const { code, meta } = err as { code?: unknown; meta?: { target?: unknown } | null }
  const target = meta?.target
  return code === 'P2002' && (
    Array.isArray(target) ? target.includes('invoice_number') : String(target ?? '').includes('invoice_number')
  )
}

export const POST = withAuth(async (req, { user }) => {
  try {
    const parsed = checkoutSchema.safeParse(await req.json())
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Datos de venta inválidos', code: 'BAD_REQUEST' },
        { status: 400 }
      )
    }
    const { items, customerId, paymentMethod, discountAmount, discountReason, notes } = parsed.data

    // 1. Verificar Caja Abierta
    const today = toZonedTime(new Date(), BOGOTA_TZ)
    const dateStr = format(today, 'yyyy-MM-dd')

    const caja = await prisma.cashRegister.findFirst({
      where: {
        date: new Date(dateStr),
        status: 'ABIERTA'
      }
    })

    if (!caja) {
      return NextResponse.json({
        error: 'No hay una caja abierta para hoy. Debe abrir caja antes de vender.',
        code: 'CASH_REGISTER_CLOSED'
      }, { status: 400 })
    }

    // 2. Procesar la venta dentro de una transacción atómica.
    // (id primitivo extraído fuera de la clausura: el análisis de flujo de
    // TypeScript que descarta `null` tras el `if (!caja)` de arriba no cruza
    // el límite de la función anidada procesarVenta, así que sin esto TS
    // seguiría viendo `caja` como potencialmente null ahí adentro)
    const cajaId = caja.id
    async function procesarVenta() {
      return prisma.$transaction(async (tx) => {
        let totalAmount = 0
        let totalCost = 0
        const saleItemsData = []

        for (const item of items) {
          const variant = await tx.productVariant.findUnique({
            where: { id: item.variantId },
            include: { product: true }
          })

          if (!variant || !variant.is_active || !variant.product.is_active) {
            throw new VentaInvalidaError(`Producto ${item.variantId} no disponible`)
          }

          if (variant.stock < item.quantity) {
            throw new VentaInvalidaError(`Stock insuficiente para ${variant.product.name} (${variant.sku}). Disponible: ${variant.stock}`)
          }

          const subtotal = item.quantity * variant.sale_price
          totalAmount += subtotal
          totalCost += item.quantity * variant.cost_price

          saleItemsData.push({
            variant_id: variant.id,
            quantity: item.quantity,
            unit_price: variant.sale_price,
            unit_cost: variant.cost_price,
            subtotal: subtotal
          })

          // Descontar Stock de forma ATÓMICA: el WHERE revalida stock >=
          // quantity en el mismo UPDATE que lo decrementa, cerrando la
          // ventana de carrera entre el SELECT de arriba y este UPDATE. Sin
          // esto, dos ventas concurrentes sobre el mismo producto pueden
          // ambas pasar el chequeo de arriba con stock=1 y dejar stock=-1
          // (sobreventa) -- reproducido empíricamente antes de este fix.
          const stockUpdate = await tx.productVariant.updateMany({
            where: { id: variant.id, stock: { gte: item.quantity } },
            data: { stock: { decrement: item.quantity } }
          })

          if (stockUpdate.count === 0) {
            throw new VentaInvalidaError(`Stock insuficiente para ${variant.product.name} (${variant.sku}): otra venta se adelantó. Intenta de nuevo.`)
          }

          // Releer el stock post-decremento para un registro de auditoría exacto
          const variantAfter = await tx.productVariant.findUniqueOrThrow({ where: { id: variant.id } })

          // Registrar Movimiento
          await tx.stockMovement.create({
            data: {
              variant_id: variant.id,
              type: 'VENTA',
              quantity_change: -item.quantity,
              quantity_before: variantAfter.stock + item.quantity,
              quantity_after: variantAfter.stock,
              created_by: user.id,
              reason: `Venta POS`
            }
          })
        }

        if (discountAmount > totalAmount) {
          throw new VentaInvalidaError('El descuento no puede ser mayor que el total de la venta')
        }

        const finalAmount = totalAmount - discountAmount
        const grossProfit = finalAmount - totalCost

        // Generar número de factura (Ejemplo: FAC-20240317-XXXX)
        const count = await tx.sale.count()
        const invoiceNumber = `FAC-${dateStr.replace(/-/g, '')}-${(count + 1).toString().padStart(4, '0')}`

        // Crear Venta
        const sale = await tx.sale.create({
          data: {
            invoice_number: invoiceNumber,
            seller_id: user.id,
            cash_register_id: cajaId,
            customer_id: customerId || null,
            subtotal: totalAmount,
            discount_amount: discountAmount,
            discount_reason: discountReason || null,
            total_amount: finalAmount,
            total_cost: totalCost,
            gross_profit: grossProfit,
            payment_method: paymentMethod,
            notes: notes || null,
            status: 'COMPLETADA',
            items: {
              create: saleItemsData
            }
          },
          include: {
             items: { include: { variant: { include: { product: true } } } }
          }
        })

        // Actualizar Caja
        const cashUpdate: Prisma.CashRegisterUpdateInput = {}
        if (paymentMethod === 'EFECTIVO') cashUpdate.total_cash_sales = { increment: finalAmount }
        if (paymentMethod === 'NEQUI') cashUpdate.total_nequi_sales = { increment: finalAmount }
        if (paymentMethod === 'BANCOLOMBIA') cashUpdate.total_bancolombia_sales = { increment: finalAmount }
        if (paymentMethod === 'TRANSFERENCIA') cashUpdate.total_transfer_sales = { increment: finalAmount }

        await tx.cashRegister.update({
          where: { id: cajaId },
          data: cashUpdate
        })

        // Actualizar Cliente (si existe)
        if (customerId) {
          await tx.customer.update({
            where: { id: customerId },
            data: {
              total_purchases: { increment: 1 },
              total_spent: { increment: finalAmount },
              last_purchase_at: new Date()
            }
          })
        }

        return sale
      })
    }

    // Reintento por colisión de invoice_number: el número de factura se
    // calcula como count()+1, que NO es seguro bajo concurrencia (dos
    // ventas simultáneas pueden leer el mismo count y calcular el mismo
    // número). Como invoice_number es @unique, la segunda choca contra esa
    // restricción y Postgres aborta esa transacción entera -- no se puede
    // "reintentar solo el create" dentro de la misma transacción abortada,
    // así que se reintenta la transacción completa desde cero. Los demás
    // errores (stock insuficiente, producto inactivo, etc.) NO se
    // reintentan: se propagan tal cual, porque reintentar no los resuelve.
    const MAX_INVOICE_RETRIES = 5
    let result: Awaited<ReturnType<typeof procesarVenta>> | undefined
    let lastError: unknown = null

    for (let attempt = 0; attempt < MAX_INVOICE_RETRIES; attempt++) {
      try {
        result = await procesarVenta()
        lastError = null
        break
      } catch (err) {
        if (!esColisionDeFactura(err)) throw err
        lastError = err
      }
    }

    if (!result) {
      throw lastError ?? new Error('No se pudo generar un número de factura único. Intenta de nuevo.')
    }

    // 3. Auditoría
    await logAudit({
      userId: user.id,
      userName: user.name,
      action: 'CREATE',
      tableName: 'sales',
      recordId: result.id,
      newValues: result,
      request: req
    })

    return NextResponse.json({ data: result })
  } catch (error) {
    if (error instanceof VentaInvalidaError) {
      return NextResponse.json({ error: error.message, code: 'VENTA_INVALIDA' }, { status: 400 })
    }
    console.error('POS Checkout Error:', error)
    return NextResponse.json({
      error: (error instanceof Error && error.message) || 'Error al procesar la venta',
      code: 'SERVER_ERROR'
    }, { status: 500 })
  }
}, { resource: 'ventas', action: 'crear' })
