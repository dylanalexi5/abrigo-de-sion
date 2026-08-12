# El Abrigo de Sión — Sistema ERP/POS

<div align="center">

**Sistema integral de gestión y punto de venta para tiendas de ropa artesanal**

Autenticación por roles • Punto de venta transaccional • Inventario en tiempo real • Dashboard con KPIs • Auditoría integrada

[Empezar](#empezar-en-local) • [Arquitectura](#arquitectura) • [Módulos](#módulos-implementados) • [Roadmap](#roadmap) • [Stack](#stack-técnico)

</div>

---

## Descripción del Proyecto

**El Abrigo de Sión** es un sistema empresarial (ERP) diseñado para gestionar completamente una tienda de ropa artesanal de lana. Desde la venta en punto de venta hasta la gestión de inventario, control de caja y análisis de negocio en tiempo real.

El proyecto surge de una necesidad real: una pequeña tienda de ruanas, chaquetas, bufandas y cobijas hechas a mano necesitaba:
- Un sistema de ventas rápido y confiable que no pierda datos
- Control exacto del inventario para saber qué está disponible
- Reconciliación de caja al cierre del día (que cuadren los números)
- Visibilidad del negocio: cuánto se vendió, cuánto se ganó, dónde están los cuellos de botella
- Seguridad: quién hizo qué, cuándo y por qué (auditoría)

Este no es un software genérico — está construido específicamente para este caso de uso, con decisiones técnicas que priorizan **exactitud**, **transaccionalidad** y **trazabilidad** sobre funcionalidades generales.

---

## Estado del Proyecto

Este es un **proyecto en desarrollo activo**, no un sistema completamente terminado. La siguiente sección es honesta sobre qué funciona hoy en producción, para no prometer lo que no existe.

### ✅ Implementado y Funcional

#### 1. **Autenticación y Control de Acceso**
- Sistema de roles granular: `SUPERADMIN`, `ADMIN`, `VENDEDOR`, `BODEGA`
- Integración Supabase Auth con sesión propia y permisos por recurso/acción
- Cada usuario tiene credenciales seguras (bcrypt)
- Diferencia clara entre operaciones: quién puede abrir caja, quién puede crear usuarios, quién solo vende

#### 2. **Punto de Venta (POS) — 100% Funcional**
El corazón del sistema. Vendedores pueden:
- **Construir órdenes**: seleccionar productos, cantidades, variantes (talla/color)
- **Aplicar descuentos**: descuento fijo en pesos o porcentaje
- **Múltiples métodos de pago**: efectivo, Nequi, Bancolombia, transferencia
- **Checkout transaccional**: 
  - Valida stock disponible (impide vender más de lo que hay)
  - Descuenta automáticamente del inventario
  - Genera número de venta secuencial
  - Registra todos los ítems vendidos con precio, cantidad, variante
  - Actualiza totales de caja por método de pago
  - **Todo en una sola transacción DB**: si algo falla, se revierten todos los cambios (no hay ventas "huérfanas")

#### 3. **Gestión de Inventario**
- **CRUD de productos** con múltiples variantes (talla: S/M/L/XL, color: Beige/Marrón/Gris)
- **Stock por variante**: saber exactamente cuántas ruanas talla L hay en la tienda
- **Ajustes manuales** con notas (ej: "Inventario inicial", "Pérdida por daño", "Devolución cliente")
- **Alertas de stock bajo**: configurables por producto, notifica si el inventario cae bajo el umbral

#### 4. **Caja Diaria — Reconciliación Automática**
- **Apertura de caja**: establecer base inicial en efectivo (ej: $50,000)
- **Resumen en tiempo real** mientras transcurre el día:
  - Ventas en **efectivo** (suma de todas las ventas en efectivo)
  - Ventas por **Nequi** (para auditoría, aunque el dinero no entra a caja)
  - Ventas por **Bancolombia** (idem)
  - Transferencias
  - **Efectivo esperado** = base inicial + ventas en efectivo
- **Cierre con arqueo**:
  - Vendedor/admin cuenta el efectivo físico en caja
  - Sistema compara: ¿conteo físico = esperado?
  - **Cuadrada** (coincide): ✓ cierre exitoso, badge verde
  - **Descuadrada** (hay diferencia): ⚠️ aviso en naranja, se registra la discrepancia

#### 5. **Dashboard Ejecutivo**
Panel principal con KPIs reales, actualizados en tiempo real:
- **Ventas del día** (cantidad en pesos)
- **Ganancias del día** (precio venta - costo)
- **Unidades vendidas** (cantidad de artículos)
- **Stock crítico**: productos con inventario bajo (rojo = muy bajo)
- **Alertas**: cambios importantes que necesitan atención

*Nota: Los números NO son datos de ejemplo — se calculan contra la base de datos real cada vez que se carga.*

#### 6. **Auditoría Integrada**
Cada operación relevante queda registrada automáticamente:
- Cada venta (qué se vendió, a quién, por cuánto, método de pago)
- Cada ajuste de inventario (qué cambió, quién lo hizo, por qué)
- Cada apertura/cierre de caja (cuándo fue, cuál fue el balance)
- Cada cambio de producto (precio anterior → nuevo precio, stock anterior → nuevo)

Cada registro de auditoría contiene:
- Usuario que hizo la acción
- IP desde donde se realizó
- Valores antes y después (para detectar cambios no autorizados)
- Timestamp exacto

---

## Módulos Implementados (Desglose Técnico)

| Módulo | Estado | Detalles |
|--------|--------|----------|
| **Autenticación** | ✅ Completo | Login, logout, sesión, roles, permisos granulares |
| **POS (Venta)** | ✅ Completo | Carrito, checkout transaccional, múltiples métodos de pago |
| **Inventario** | ✅ Completo | CRUD de productos, variantes, stock por variante, alertas |
| **Caja** | ✅ Completo | Apertura, resumen en vivo, cierre con arqueo automático |
| **Dashboard** | ✅ Completo | KPIs reales, alertas, stock crítico |
| **Auditoría** (backend) | ✅ Completo | Logging automático de operaciones |
| **Historial de Ventas** | 🔄 Próximo | POS ya genera datos; falta UI para consultar |
| **Compras a Proveedores** | ⏳ Pendiente | Modelo en schema; falta flujo completo |
| **Gestión de Clientes** | ⏳ Pendiente | CRUD de clientes (modelo existe, falta UI) |
| **Gestión de Proveedores** | ⏳ Pendiente | CRUD de proveedores |
| **Reportes Avanzados** | ⏳ Pendiente | Gráficos de tendencias, análisis por período |
| **Auditoría (UI)** | ⏳ Pendiente | Logs ya se guardan; falta pantalla de consulta |

---

## Roadmap

### Fase 2 (Próximo)
- [ ] **Ventas - Historial**: Listar todas las ventas del día/mes con filtros (método pago, producto, cliente)
- [ ] **Compras**: Crear orden de compra, recibir en inventario, registrar gasto

### Fase 3
- [ ] **Clientes**: CRUD, histórico de compras, descuentos por volumen
- [ ] **Proveedores**: CRUD, histórico de compras, alertas de stock bajo

### Fase 4
- [ ] **Reportes**: Gráficos de ventas, tendencias, rentabilidad por producto
- [ ] **Configuración**: Ajustes de tienda, usuarios, alertas personalizadas

### Deudas Técnicas Conocidas
- **Sin tests automatizados** (unitarios, integración, e2e) — antes de producción crítico
- **npm audit**: existen vulnerabilidades en dependencias — correr `npm audit fix` antes de producción
- **Autenticación dual**: actualmente sincroniza usuario vs Supabase Auth en cada login (fricción arquitectónica)
- **Migraciones Prisma**: usando `db push` en dev; pasar a migraciones versionadas (`migrate deploy`) antes de producción
- **Secrets en git history**: limpiar con `git filter-repo` si hubo exposiciones previas

---

## Stack Técnico

Cada tecnología fue elegida por una razón específica (no son modas). Aquí están las librerías **realmente usadas** en el código:

### Backend (Node.js / Next.js Route Handlers)
- **Framework**: Next.js 16 (App Router) — API endpoints type-safe en TypeScript
- **ORM**: Prisma 6 — migraciones, type-safe queries, transacciones ACID
- **Base de datos**: PostgreSQL via Supabase — confiable, transaccional, perfecta para datos críticos
- **Validación**: Zod — schemas que validan en runtime (no solo en compilación)

**Por qué estas elecciones:**
- Prisma fuerza exactitud en queries y maneja transacciones automáticamente (crítico para POS)
- PostgreSQL ofrece ACID compliance — si una venta falla, se revierten todos los cambios
- Zod valida input del cliente antes de tocar la base de datos (seguridad + confiabilidad)

### Frontend (React)
- **Framework**: React 19 + TypeScript strict mode
- **Gestión de estado**: 
  - Zustand (carrito del POS — estado local y efímero)
  - TanStack Query v5 (fetching, caché, invalidación automática de datos)
- **Validación de formularios**: React Hook Form + Zod
- **UI Components**: Tailwind CSS v4 + componentes propios (estilo shadcn/ui)
- **Notificaciones**: Sonner (toasts elegantes para feedback)
- **Gráficos**: Recharts (KPIs en dashboard)

**Por qué estas elecciones:**
- Zustand es minimalista pero poderoso para estado simple (no overkill como Redux)
- React Query maneja caché y actualizaciones automáticas — los datos siempre están frescos
- Tailwind permite componentes customizados sin CSS bloat
- TypeScript strict mode atrapa errores en compilación que rompen en producción

### DevOps / Infraestructura
- **Hosting**: Vercel (auto-deploy desde git, serverless)
- **Base de datos**: Supabase (PostgreSQL + Auth + almacenamiento, plan gratis viable)
- **Auth**: Supabase Auth + sesión propia (cookies seguras, roles custom)

---

## Arquitectura

### Flujo de una Venta (Caso de Uso Real)

```
1. Vendedor abre POS (página /dashboard/pos)
   ↓
2. Busca producto "Ruana Botones Café M" → aparece en carrito
   ↓
3. Ingresa cantidad (3) → se suma al carrito (Zustand)
   ↓
4. Aplica descuento 10% → se calcula en el carrito
   ↓
5. Selecciona método: "Nequi"
   ↓
6. Click "Cobrar" → POST /api/pos/checkout
   ↓
7. Backend (Prisma transaction):
   - Valida stock disponible (¿hay 3 ruanas?)
   - Descuenta del inventario
   - Crea registro Sale (venta maestra)
   - Crea registros SaleItem (cada línea)
   - Actualiza CashRegister totals
   - Registra en audit_logs
   - COMMIT todo junto (si algo falla, ← ROLLBACK)
   ↓
8. Frontend recibe confirmación + número de venta
   ↓
9. Imprime factura (datos de la venta)
   ↓
10. Carrito se limpia → listo para siguiente venta
```

**Por qué una transacción atómica:** Si el servidor falla después de descontar stock pero antes de crear la Sale, estaríamos con stock errado y sin registro de venta. Con transacciones Prisma, o todo se guarda o nada.

### Estructura de Directorios

```
app/
  (auth)/                     # Páginas públicas
    login/page.tsx
    logout/page.tsx
  (dashboard)/                # Páginas protegidas (requieren sesión)
    dashboard/page.tsx        # KPIs principales
    pos/page.tsx              # Punto de venta
    inventario/page.tsx       # Productos y stock
    caja/page.tsx             # Apertura/cierre de caja
    ventas/page.tsx           # [Próximo] Historial de ventas
    ...
  api/
    auth/[action]/route.ts    # Login, logout, register
    pos/checkout/route.ts     # Transacción de venta
    caja/abrir/route.ts       # Abrir caja del día
    caja/cerrar/route.ts      # Cerrar caja con arqueo
    caja/estado/route.ts      # Obtener estado actual
    inventario/[id]/route.ts  # CRUD productos
    dashboard/kpis/route.ts   # Datos para dashboard
    ...

components/
  shared/                     # Componentes reutilizables
    PageHeader.tsx            # Encabezado de página
    ProtectedRoute.tsx        # Guard de autenticación
  pos/
    PosCart.tsx               # Carrito de compras
    PosCheckout.tsx           # Checkout
  inventario/
    ProductForm.tsx           # Crear/editar producto
    StockAdjustment.tsx       # Ajustar stock
  caja/
    CajaView.tsx              # Apertura/cierre de caja
  ...

hooks/
  pos/use-pos.ts              # React Query para POS
  inventario/use-inventario.ts
  caja/use-caja.ts
  ...

lib/
  auth/
    session.ts                # Gestión de sesión
    permissions.ts            # Control de acceso por rol
    guards.ts                 # Middleware de protección
  prisma/
    client.ts                 # Cliente de Prisma
  validations/
    pos.schemas.ts            # Zod schemas para POS
    inventario.schemas.ts
    caja.schemas.ts
  utils/
    format.ts                 # Formateo de dinero, fechas
    ...

prisma/
  schema.prisma               # Modelo de datos (tablas)
  seed.ts                     # Datos de prueba
```

---

## Empezar en Local

## Empezar en local

### Opción A: Setup Rápido (Recomendado)

**Requisitos previos:**
- Node.js 20+ ([descargar](https://nodejs.org/))
- PostgreSQL (recomendado: [Supabase gratis](https://supabase.com) — incluye 2GB almacenamiento)

**1. Clonar y entrar al directorio:**
```bash
git clone https://github.com/dylanalexi5/abrigo-de-sion.git
cd abrigo-de-sion
```

**2. Configurar variables de entorno:**
```bash
cp .env.example .env
```

Luego edita `.env` con tus credenciales de Supabase:
- Entra a tu proyecto Supabase → **Settings → Database**
  - Copia `Connection pooling string` → `DATABASE_URL`
  - Copia `Direct connection string` → `DIRECT_URL`
- **Settings → API**
  - Copia `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
  - Copia `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - Copia `service_role` → `SUPABASE_SERVICE_ROLE_KEY`

**3. Instalar dependencias y preparar BD:**
```bash
npm install                 # Instala dependencias + genera Prisma Client (automático)
npx prisma db push        # Crea todas las tablas en PostgreSQL
npm run prisma:seed       # Carga datos de prueba
```

**4. Iniciar servidor de desarrollo:**
```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en el navegador.

---

### Usuarios de Prueba Incluidos

Después de `npm run prisma:seed`, puedes loguear con cualquiera de estos:

| Rol | Email | Password | Acceso |
|-----|-------|----------|--------|
| SUPERADMIN | `admin@abrigodesion.co` | `Admin2026!` | Todo el sistema |
| VENDEDOR | `vendedor@abrigodesion.co` | `Vend2026!` | POS + Inventario + Caja |

**Nota:** Estas son credenciales de desarrollo local. Nunca uses en producción.

---

### Opción B: Setup con Docker (Si tienes Docker)

```bash
docker compose up -d          # Inicia PostgreSQL localmente
cp .env.example .env          # Configurar localhost connection
npm install
npx prisma db push
npm run prisma:seed
npm run dev
```

---

## Testear la Aplicación Localmente

### Flujo Recomendado (5 minutos):

1. **Login** como `vendedor@abrigodesion.co` / `Vend2026!`

2. **Dashboard** → Verifica que aparezcan KPIs con datos reales (ventas, ganancias, alertas)

3. **Inventario** → Ve productos pre-cargados (Ruanas, Chaquetas, etc.) con stock

4. **Abrir Caja**:
   - Ingresa base inicial: `50000`
   - Click "Abrir caja"
   - Verifica que aparezca badge "Abierta" en verde

5. **Ir a POS** (Punto de Venta):
   - Busca "Ruana Clásica Cruzada" (color Crudo, $85,000)
   - Agrega cantidad 1
   - Aplica descuento 10% → queda en $76,500
   - Selecciona "Efectivo"
   - Click "Cobrar"
   - Verifica: número de venta, se actualizó el carrito

6. **Volver a Caja**:
   - Verifica que "Efectivo esperado" ahora incluye la venta: `50000 + 76500 = 126500`
   - Ingresa conteo físico: `126500`
   - Click "Cerrar caja"
   - Verifica: arqueo "Cuadrada" en azul (coincidió)

> Estos números (producto, precio, descuento) son los del set de datos que carga `npm run prisma:seed` — si cambiaste el seed, ajusta el ejemplo de acuerdo a los productos y precios que quedaron cargados.

---

## Build de Producción

```bash
npm run build          # Compila TypeScript, optimiza bundle
npm run start          # Inicia servidor en puerto 3000
```

Para desplegar en Vercel (recomendado):
```bash
git push               # Vercel auto-detecta cambios
```

---

## Troubleshooting

### Error: `Prisma Client not found`
**Causa:** `npm install` no ejecutó postinstall  
**Solución:** `npx prisma generate`

### Error: `P1000` (Can't reach database server)
**Causa:** Credenciales de Supabase incorrectas en `.env`  
**Solución:** Verifica DATABASE_URL y DIRECT_URL en `.env`

### Error: `Missing required env variable NEXT_PUBLIC_SUPABASE_URL`
**Causa:** `.env` incompleto  
**Solución:** Copia nuevamente desde `.env.example` y completa todos los valores

---

## Decisiones de Diseño Explicadas

### ¿Por qué Prisma?
- **Type-safety:** errores de queries atrapados en compilación, no en runtime
- **Transacciones automáticas:** `prisma.$transaction()` garantiza ACID
- **Migrations:** histórico de cambios en schema (importante en producción)

### ¿Por qué Supabase?
- **PostgreSQL:** confiable, ACID, perfecto para datos críticos (ventas)
- **Auth integrado:** manejo de usuarios sin reinventar rueda
- **Gratuito:** plan free incluye 2GB de DB y 2M requests/mes (suficiente para pyme)
- **Escalable:** si crece, simplemente subes plan

### ¿Por qué Next.js?
- **API + Frontend en un repo:** una fuente de verdad, deploy unitario
- **SSR + ISR:** páginas se renderizan en servidor (datos frescos, seguro)
- **Route Handlers:** endpoints REST type-safe sin bajar a Express
- **Vercel:** despliega automáticamente, gratuito para hobby tier

---

## Notas sobre Seguridad y Producción

Antes de llevar a producción (tienda real vendiendo dinero real):

- [ ] **Tests:** escribir tests unitarios/integración para checkout (es crítico)
- [ ] **Auditoría de seguridad:** revisar permisos, validaciones, inyecciones SQL
- [ ] **npm audit:** correr `npm audit fix`, revisar vulnerabilidades
- [ ] **Backup:** configurar backups automáticos de PostgreSQL en Supabase
- [ ] **Monitoring:** agregar error tracking (Sentry) para alertas de crashes
- [ ] **HTTPS:** Vercel lo maneja automáticamente
- [ ] **Rate limiting:** agregar rate limits en endpoints críticos (checkout, login)
- [ ] **Data encryption:** sensibles como SSN/tarjetas deben estar encriptadas
- [ ] **Migraciones Prisma:** cambiar de `db push` a `migrate deploy` para control de versiones

---

## Roadmap Visual

```
✅ [Fase 1 Completa]          🔄 [Fase 2 En Progreso]      ⏳ [Fase 3 Pendiente]
├─ POS                        ├─ Historial Ventas          ├─ Reportes
├─ Inventario                 ├─ Compras                   ├─ Análisis
├─ Caja                        └─ Clientes                  ├─ Integraciones
├─ Dashboard                                               └─ Mobile App
└─ Auditoría (backend)
```

---

## Créditos y Licencia

**Desarrollado por:** Dylan (desarrollo original)  
**Última actualización:** Agosto 2026

Este proyecto está disponible bajo licencia MIT — libre de usar, modificar y distribuir.

---

_**Nota final:** Este README refleja el estado REAL del código, no aspiraciones. Se actualiza con cada módulo completado. Si algo en este documento no funciona como se describe, es un bug — [abre un issue](https://github.com/dylanalexi5/abrigo-de-sion/issues)._
