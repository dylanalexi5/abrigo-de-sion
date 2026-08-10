# El Abrigo de Sión — ERP/POS

Sistema interno de gestión para una tienda de ropa artesanal de lana (ruanas, chaquetas, bufandas, cobijas). Next.js 16 (App Router) + Prisma/PostgreSQL (Supabase), con autenticación por roles, un punto de venta transaccional y un panel de KPIs en tiempo real.

## Estado del proyecto

Este es un proyecto en desarrollo activo, no un sistema terminado. La siguiente sección refleja lo que realmente funciona hoy, para no presentar como listo lo que todavía no lo está.

### Implementado y funcional

- **Autenticación por roles** (`SUPERADMIN`, `ADMIN`, `VENDEDOR`, `BODEGA`) vía Supabase Auth + sesión propia, con permisos granulares por recurso/acción (`lib/auth/permissions.ts`).
- **Punto de venta (POS)**: carrito, checkout transaccional que valida stock, descuenta inventario, genera factura, registra el movimiento y actualiza caja y cliente — todo en una sola transacción de base de datos.
- **Productos e inventario**: CRUD de productos con variantes (talla/color), ajuste manual de stock con alertas automáticas de stock bajo.
- **Caja diaria**: apertura con base inicial en efectivo, resumen en vivo de ventas por método de pago, cierre con arqueo (calcula el efectivo esperado y avisa si el conteo no cuadra).
- **Dashboard**: KPIs de ventas del día/mes, ganancias, stock crítico y alertas, calculados en tiempo real contra la base de datos (no son datos de ejemplo).
- **Auditoría interna**: cada operación relevante (venta, ajuste de stock, apertura/cierre de caja, cambios de producto) queda registrada en `audit_logs` con usuario, IP y valores antes/después.

### Roadmap / pendiente

Estas pantallas existen en la navegación pero hoy son solo maquetas ("Próximamente"), sin lógica detrás:

- **Ventas** — listado/historial. El POS ya genera los datos (`Sale`, `SaleItem`); falta la vista de consulta.
- **Compras** — a proveedores. El modelo `Purchase` existe en el schema; falta el flujo completo.
- **Clientes** — CRUD. El modelo y el checkout del POS ya lo referencian; falta la pantalla de gestión.
- **Proveedores** — CRUD.
- **Reportes**.
- **Configuración**.
- **Auditoría (UI)** — los logs ya se guardan en cada operación; falta la pantalla para consultarlos.

Otras deudas técnicas conocidas, para que no sorprendan:

- **Sin tests automatizados** (unitarios, integración o e2e).
- `npm audit` reporta vulnerabilidades en dependencias — correr `npm audit fix` y revisar antes de producción.
- El login sincroniza el usuario contra Supabase Auth en cada intento, lo que reescribe la contraseña ahí en cada login; es un punto de fricción arquitectónica pendiente de simplificar a un solo mecanismo de autenticación.
- No hay carpeta de migraciones de Prisma todavía (`prisma db push` en vez de `prisma migrate`) — está bien para desarrollo, pero antes de producción conviene pasar a migraciones versionadas.

## Stack

Librerías realmente usadas en el código (no solo declaradas):

- **Framework**: Next.js 16 (App Router) + React 19 + TypeScript
- **Base de datos**: PostgreSQL vía Prisma 6 + Supabase (conexión pooled para runtime, directa para `db push`)
- **Auth**: Supabase Auth (`@supabase/ssr`) + bcrypt para verificación local de contraseña
- **Estado / datos**: Zustand (carrito del POS), TanStack Query (fetching + cache + invalidación)
- **Validación**: Zod + React Hook Form
- **UI**: Tailwind CSS v4, componentes propios estilo shadcn, Recharts para gráficos, Sonner para notificaciones

## Empezar en local

### 1. Requisitos

- Node.js 20+
- Un proyecto de PostgreSQL (recomendado: [Supabase](https://supabase.com), el plan gratis alcanza)

### 2. Variables de entorno

```bash
cp .env.example .env
```

Completá `.env` con los datos de tu proyecto de Supabase: **Settings → Database** para `DATABASE_URL`/`DIRECT_URL`, **Settings → API** para las keys.

### 3. Instalar y preparar la base de datos

```bash
npm install          # también corre "prisma generate" automáticamente (postinstall)
npx prisma db push   # crea las tablas en tu base de datos
npm run prisma:seed  # datos de prueba: tienda, 2 usuarios, proveedores, clientes, productos
```

El seed crea estos usuarios de prueba (**solo para desarrollo local**, no son credenciales de producción):

| Rol | Email | Password |
|---|---|---|
| SUPERADMIN | `admin@abrigodesion.co` | `Admin2026!` |
| VENDEDOR | `vendedor@abrigodesion.co` | `Vend2026!` |

### 4. Correr la app

```bash
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000).

### 5. Build de producción

```bash
npm run build && npm run start
```

## Estructura

```
app/
  (auth)/           páginas de login
  (dashboard)/      páginas protegidas: dashboard, pos, productos, inventario, caja, ...
  api/              endpoints REST (Next.js Route Handlers)
components/         componentes de UI, organizados por módulo
hooks/              hooks de TanStack Query por módulo
lib/
  auth/             sesión, permisos, guards, auditoría
  prisma/           cliente de Prisma y selectors
  validations/      esquemas Zod por módulo
prisma/
  schema.prisma     modelo de datos
  seed.ts           datos de prueba
```

---

_Este README refleja el estado real del código, no un roadmap aspiracional — se actualiza a medida que se completan módulos._
