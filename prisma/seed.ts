// Carga .env explícitamente: a diferencia de Next.js, ts-node no inyecta
// automáticamente las variables de entorno del proyecto. Sin esto,
// DATABASE_URL queda undefined y Prisma falla con "Environment variable
// not found: DATABASE_URL" al correr `npm run prisma:seed` directo.
import 'dotenv/config'
import { PrismaClient, ProductCategory, PaymentMethod } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
    console.log('Iniciando seed de datos...')

    // 1. Store Settings
    await prisma.storeSettings.upsert({
        where: { id: 1 },
        update: {},
        create: {
            business_name: 'El Abrigo de Sión',
            nit: '901234567-8',
            address: 'Calle Ficticia 123, Local 4',
            phone: '+57 300 123 4567',
            city: 'Bogotá, Colombia',
            low_stock_threshold: 3,
            currency: 'COP',
            notification_emails: ['admin@abrigodesion.co'],
        },
    })
    console.log('✅ Store Settings creados')

    // 2. Usuarios
    const adminPasswordHash = await bcrypt.hash('Admin2026!', 12)
    const sellerPasswordHash = await bcrypt.hash('Vend2026!', 12)

    const admin = await prisma.user.upsert({
        where: { email: 'admin@abrigodesion.co' },
        update: {},
        create: {
            name: 'Dueño Sión',
            email: 'admin@abrigodesion.co',
            password_hash: adminPasswordHash,
            role: 'SUPERADMIN',
        },
    })

    const seller = await prisma.user.upsert({
        where: { email: 'vendedor@abrigodesion.co' },
        update: {},
        create: {
            name: 'Vendedor Demo',
            email: 'vendedor@abrigodesion.co',
            password_hash: sellerPasswordHash,
            role: 'VENDEDOR',
        },
    })
    console.log('✅ Usuarios creados')

    // 3. Proveedores
    const suppliersData = [
        { name: 'Tejidos Andinos SAS', contact_name: 'Carlos Ruiz', city: 'Villa de Leyva', phone: '3100000001' },
        { name: 'Ruanas Boyacá', contact_name: 'María Pérez', city: 'Nobsa', phone: '3100000002' },
        { name: 'Lanas y Telares', contact_name: 'Juan Gómez', city: 'Bogotá', phone: '3100000003' },
    ]

    const suppliers = []
    for (const s of suppliersData) {
        const supplier = await prisma.supplier.create({ data: s })
        suppliers.push(supplier)
    }
    console.log('✅ Proveedores creados')

    // 4. Clientes
    const customersData = [
        { name: 'Ana Martínez', phone: '3201112233', city: 'Bogotá', email: 'ana@ejemplo.com' },
        { name: 'Luis Fernando', phone: '3156667788', city: 'Tunja', email: 'luis@ejemplo.com' },
        { name: 'Carmen Rosa', phone: '3009998877', city: 'Medellín' },
    ]

    const customers = []
    for (const c of customersData) {
        const customer = await prisma.customer.create({ data: c })
        customers.push(customer)
    }
    console.log('✅ Clientes creados')

    // 5. Productos y Variantes
    const productsData = [
        {
            name: 'Ruana Clásica Cruzada', category: 'RUANA', slug: 'ruana-clasica-cruzada',
            description: 'Ruana tradicional tejida a mano con lana de oveja 100% natural.',
            spiritual_inspiration: '"Y sobre todo, vestíos de amor, que es el vínculo perfecto." - Colosenses 3:14',
            variants: [
                { color: 'Crudo', size: 'Única', sku: 'ABR-RUA-CRU-UNI', cost_price: 35000, sale_price: 85000, stock: 15 },
                { color: 'Gris', size: 'Única', sku: 'ABR-RUA-GRI-UNI', cost_price: 35000, sale_price: 85000, stock: 8 },
            ]
        },
        {
            name: 'Chaqueta Ovejo', category: 'CHAQUETA', slug: 'chaqueta-ovejo',
            description: 'Chaqueta forrada para el frío intenso.',
            spiritual_inspiration: 'Cobijo y resguardo en tiempos de invierno.',
            variants: [
                { color: 'Beige', size: 'M', sku: 'ABR-CHA-BEI-M', cost_price: 45000, sale_price: 120000, stock: 5 },
                { color: 'Beige', size: 'L', sku: 'ABR-CHA-BEI-L', cost_price: 45000, sale_price: 120000, stock: 12 },
                { color: 'Negro', size: 'L', sku: 'ABR-CHA-NEG-L', cost_price: 46000, sale_price: 125000, stock: 4 },
            ]
        },
        {
            name: 'Bufanda Telar', category: 'BUFANDA', slug: 'bufanda-telar',
            description: 'Bufanda extra larga para doble vuelta.',
            variants: [
                { color: 'Rojo', size: 'Única', sku: 'ABR-BUF-ROJ-UNI', cost_price: 15000, sale_price: 35000, stock: 25 },
                { color: 'Azul', size: 'Única', sku: 'ABR-BUF-AZU-UNI', cost_price: 15000, sale_price: 35000, stock: 20 },
            ]
        },
        {
            name: 'Cobija Matrimonial', category: 'COBIJA', slug: 'cobija-matrimonial',
            description: 'Cobija pesada para cama doble.',
            variants: [
                { color: 'Blanco', size: 'Doble', sku: 'ABR-COB-BLA-DOB', cost_price: 60000, sale_price: 150000, stock: 10 },
            ]
        },
        {
            name: 'Ruana Botones', category: 'RUANA', slug: 'ruana-botones',
            description: 'Estilo moderno con botones de madera.',
            variants: [
                { color: 'Café', size: 'S', sku: 'ABR-RUA-CAF-S', cost_price: 40000, sale_price: 95000, stock: 14 },
                { color: 'Café', size: 'M', sku: 'ABR-RUA-CAF-M', cost_price: 40000, sale_price: 95000, stock: 25 },
            ]
        },
    ]

    const allVariants = []

    for (const p of productsData) {
        const product = await prisma.product.create({
            data: {
                name: p.name,
                category: p.category as ProductCategory,
                slug: p.slug,
                description: p.description,
                spiritual_inspiration: p.spiritual_inspiration,
                variants: {
                    create: p.variants.map(v => ({
                        ...v,
                    }))
                }
            },
            include: { variants: true }
        })

        // Crear StockMovement inicial (COMPRA) para cada variante
        for (const v of product.variants) {
            allVariants.push(v)
            await prisma.stockMovement.create({
                data: {
                    variant_id: v.id,
                    type: 'COMPRA',
                    quantity_change: v.stock,
                    quantity_before: 0,
                    quantity_after: v.stock,
                    reason: 'Inventario inicial (Seed)',
                    created_by: admin.id
                }
            })
        }
    }
    console.log('✅ Productos, Variantes y StockMovements V1 (compras iniciales) creados')

    // 6. Compras y PurchaseItems
    for (let i = 0; i < 5; i++) {
        const supplier = suppliers[i % suppliers.length]
        const numItems = Math.floor(Math.random() * 3) + 1
        const purchaseItems = []
        let totalAmount = 0

        // Seleccionar variates random
        const shuffledVariants = [...allVariants].sort(() => 0.5 - Math.random())
        const selectedVariants = shuffledVariants.slice(0, numItems)

        for (const variant of selectedVariants) {
            const qty = Math.floor(Math.random() * 10) + 1
            const subtotal = qty * variant.cost_price
            totalAmount += subtotal
            purchaseItems.push({
                variant_id: variant.id,
                quantity: qty,
                unit_cost: variant.cost_price,
                subtotal
            })
        }

        await prisma.purchase.create({
            data: {
                invoice_number: `INV-${1000 + i}`,
                supplier_id: supplier.id,
                purchased_by: admin.id,
                total_amount: totalAmount,
                payment_status: i % 2 === 0 ? 'PAGADO' : 'PENDIENTE',
                payment_date: i % 2 === 0 ? new Date() : null,
                items: {
                    create: purchaseItems
                }
            }
        })
    }
    console.log('✅ Compras creadas')

    // 7. Ventas históricas (Distribuidas en los últimos 3 meses)
    //
    // A propósito NO se abre una caja para "hoy" acá: eso bloqueaba el
    // paso "Abrir Caja" del flujo documentado en el README (CashRegister.date
    // es @unique por día, así que si el seed ya abrió una con base 100000,
    // abrir una nueva con base 50000 como dice el README era imposible).
    // Dejamos que abrir la caja de hoy sea el primer paso real que hace
    // quien prueba la app, tal como está documentado.
    const paymentMethods = ['EFECTIVO', 'NEQUI', 'BANCOLOMBIA', 'TRANSFERENCIA']

    let currentInvoiceNum = 1

    for (let i = 0; i < 30; i++) {
        const saleDate = new Date()
        // Restar entre 1 y 89 días (nunca 0): estas son ventas HISTÓRICAS,
        // deben quedar estrictamente en el pasado para no chocar con la
        // caja de "hoy" que abre quien prueba la app.
        saleDate.setDate(saleDate.getDate() - (Math.floor(Math.random() * 89) + 1))

        const numItems = Math.floor(Math.random() * 4) + 1
        const saleItems = []
        let totalCost = 0
        let totalAmount = 0

        const shuffledVariants = [...allVariants].sort(() => 0.5 - Math.random())
        const selectedVariants = shuffledVariants.slice(0, numItems)

        for (const variant of selectedVariants) {
            const qty = Math.floor(Math.random() * 2) + 1
            const subtotal = qty * variant.sale_price
            const costSubtotal = qty * variant.cost_price

            totalAmount += subtotal
            totalCost += costSubtotal

            saleItems.push({
                variant_id: variant.id,
                quantity: qty,
                unit_price: variant.sale_price,
                unit_cost: variant.cost_price,
                subtotal: subtotal
            })

            // Movimiento de stock de la venta
            await prisma.stockMovement.create({
                data: {
                    variant_id: variant.id,
                    type: 'VENTA',
                    quantity_change: -qty,
                    quantity_before: variant.stock + qty, // Simulando stock anterior
                    quantity_after: variant.stock,
                    reason: `Venta ${currentInvoiceNum}`,
                    created_by: seller.id,
                    created_at: saleDate
                }
            })
        }

        const paymentMethod = paymentMethods[Math.floor(Math.random() * paymentMethods.length)]

        await prisma.sale.create({
            data: {
                invoice_number: `V-2026-${currentInvoiceNum.toString().padStart(4, '0')}`,
                type: 'MOSTRADOR',
                seller_id: seller.id,
                cash_register_id: null, // ventas históricas, no ligadas a la caja de hoy
                customer_id: i % 5 === 0 ? customers[Math.floor(Math.random() * customers.length)].id : null,
                subtotal: totalAmount,
                total_amount: totalAmount,
                total_cost: totalCost,
                gross_profit: totalAmount - totalCost,
                payment_method: paymentMethod as PaymentMethod,
                created_at: saleDate,
                items: {
                    create: saleItems
                }
            }
        })

        currentInvoiceNum++
    }

    console.log('✅ Ventas creadas')
    console.log('🎉 Seed completado exitosamente.')
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
