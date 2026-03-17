import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma/client'
import { withAuth } from '@/lib/auth/guards'
import { logAudit } from '@/lib/auth/audit'
import { format } from 'date-fns'
import { toZonedTime } from 'date-fns-tz'

const BOGOTA_TZ = 'America/Bogota'

export const POST = withAuth(async (req, { user }) => {
  try {
    const body = await req.json()
    const { items, customerId, paymentMethod, discountAmount, discountReason, notes } = body

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'El carrito está vacío', code: 'BAD_REQUEST' }, { status: 400 })
    }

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

    // 2. Procesar Venta en Transacción
    const result = await prisma.$transaction(async (tx) => {
      let totalAmount = 0
      let totalCost = 0
      const saleItemsData = []

      for (const item of items) {
        const variant = await tx.productVariant.findUnique({
          where: { id: item.variantId },
          include: { product: true }
        })

        if (!variant || !variant.is_active || !variant.product.is_active) {
          throw new Error(`Producto ${item.variantId} no disponible`)
        }

        if (variant.stock < item.quantity) {
          throw new Error(`Stock insuficiente para ${variant.product.name} (${variant.sku}). Disponible: ${variant.stock}`)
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

        // Descontar Stock
        await tx.productVariant.update({
          where: { id: variant.id },
          data: { stock: { decrement: item.quantity } }
        })

        // Registrar Movimiento
        await tx.stockMovement.create({
          data: {
            variant_id: variant.id,
            type: 'VENTA',
            quantity_change: -item.quantity,
            quantity_before: variant.stock,
            quantity_after: variant.stock - item.quantity,
            created_by: user.id,
            reason: `Venta POS`
          }
        })
      }

      const finalAmount = totalAmount - (discountAmount || 0)
      const grossProfit = finalAmount - totalCost

      // Generar número de factura (Ejemplo: FAC-20240317-XXXX)
      const count = await tx.sale.count()
      const invoiceNumber = `FAC-${dateStr.replace(/-/g, '')}-${(count + 1).toString().padStart(4, '0')}`

      // Crear Venta
      const sale = await tx.sale.create({
        data: {
          invoice_number: invoiceNumber,
          seller_id: user.id,
          cash_register_id: caja.id,
          customer_id: customerId || null,
          subtotal: totalAmount,
          discount_amount: discountAmount || 0,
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
      const cashUpdate: any = {}
      if (paymentMethod === 'EFECTIVO') cashUpdate.total_cash_sales = { increment: finalAmount }
      if (paymentMethod === 'NEQUI') cashUpdate.total_nequi_sales = { increment: finalAmount }
      if (paymentMethod === 'BANCOLOMBIA') cashUpdate.total_bancolombia_sales = { increment: finalAmount }
      if (paymentMethod === 'TRANSFERENCIA') cashUpdate.total_transfer_sales = { increment: finalAmount }
      
      await tx.cashRegister.update({
        where: { id: caja.id },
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

    // 3. Auditoría
    await logAudit({
      userId: user.id,
      userName: user.name,
      action: 'CREATE',
      tableName: 'sales',
      recordId: result.id,
      newValues: result as any,
      request: req
    })

    return NextResponse.json({ data: result })
  } catch (error: any) {
    console.error('POS Checkout Error:', error)
    return NextResponse.json({ 
      error: error.message || 'Error al procesar la venta', 
      code: 'SERVER_ERROR' 
    }, { status: 500 })
  }
})
