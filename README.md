# El Abrigo de Sión — ERP y punto de venta

[![tests](https://github.com/dylanalexi5/abrigo-de-sion/actions/workflows/tests.yml/badge.svg)](https://github.com/dylanalexi5/abrigo-de-sion/actions/workflows/tests.yml)

Sistema de gestión y punto de venta para una tienda pequeña de ropa artesanal de lana (ruanas, chaquetas, bufandas y cobijas). Está hecho con **Next.js 16**, **Prisma 6**, **PostgreSQL en Supabase** y **Supabase Auth**.

Es un proyecto en desarrollo: el punto de venta, el inventario, la caja diaria y el panel de indicadores funcionan; ventas, compras, clientes, proveedores, reportes, configuración y la pantalla de auditoría todavía son pantallas de "Próximamente". [ESTADO.md](ESTADO.md) tiene el detalle por archivo.

---

## Qué funciona hoy

| Módulo | Estado | Dónde está |
| :--- | :--- | :--- |
| Inicio de sesión y roles | ✅ | `app/api/auth/`, `lib/auth/` |
| Punto de venta (POS) | ✅ | `app/(dashboard)/pos`, `app/api/pos/` |
| Productos y variantes | ✅ | `app/(dashboard)/productos`, `app/api/productos/` |
| Inventario: ajustes y movimientos | ✅ | `app/(dashboard)/inventario`, `app/api/inventario/` |
| Caja diaria: apertura, resumen y cierre con arqueo | ✅ | `app/(dashboard)/caja`, `app/api/caja/` |
| Panel con indicadores y gráficas | ✅ | `app/(dashboard)/dashboard`, `app/api/dashboard/` |
| Registro de auditoría (backend) | ✅ | `lib/auth/audit.ts` y las rutas que escriben |
| Historial de ventas, compras, clientes, proveedores, reportes, configuración, auditoría (pantalla) | 🔜 Próximamente | Las páginas muestran `ComingSoon`; los modelos ya existen en `prisma/schema.prisma` |

**Roles:** `SUPERADMIN`, `ADMIN`, `VENDEDOR` y `BODEGA`. Los permisos por acción están en `lib/auth/permissions.ts` (por ejemplo, solo `SUPERADMIN`, `ADMIN` y `VENDEDOR` pueden vender).

**Punto de venta:** búsqueda de productos, carrito (Zustand), descuento fijo en pesos y pago en efectivo, Nequi, Bancolombia o transferencia. El checkout exige caja abierta.

**Inventario:** productos con variantes por talla y color, stock por variante, imagen del producto (Supabase Storage) y ajustes manuales con motivo. Un ajuste que deja el stock en o por debajo del mínimo crea una alerta.

**Caja:** se abre con una base en efectivo; el resumen suma las ventas por método de pago. Al cerrar se cuenta el efectivo: si coincide con base + ventas en efectivo queda `CUADRADA`; si no, `DESCUADRADA` con la diferencia.

**Auditoría:** se registran inicio y cierre de sesión, ventas, apertura y cierre de caja, ajustes de stock, cambios de productos y variantes, y alertas. Los registros que pasan por `logAudit` guardan también la IP y el navegador.

---

## Cómo funciona una venta

```mermaid
flowchart TD
    A[Carrito en el POS] --> B[POST /api/pos/checkout]
    B --> C{Sesión verificada y<br/>permiso ventas.crear}
    C -->|no| X[401 / 403]
    C -->|sí| D{Cuerpo válido<br/>Zod}
    D -->|no| Y[400]
    D -->|sí| E{Caja abierta hoy<br/>hora de Bogotá}
    E -->|no| Z[400 CASH_REGISTER_CLOSED]
    E -->|sí| F[Transacción Prisma]
    F --> G[Por cada ítem: descuenta stock<br/>solo si alcanza, y registra el movimiento]
    G --> H[Crea la venta y sus ítems<br/>y suma al total de la caja]
    H --> I[Commit]
    I --> J[Registro de auditoría]
```

- El stock se descuenta con un `UPDATE ... WHERE stock >= cantidad`: si dos ventas compiten por la última unidad, solo una pasa. Hay un test con cinco ventas simultáneas sobre stock 1.
- Si falta stock, el producto está inactivo o el descuento es mayor que el total, se deshace todo y responde `400 VENTA_INVALIDA`.
- El número de factura es `FAC-AAAAMMDD-NNNN`. Se calcula con `count() + 1` y, si choca con otro, se reintenta la transacción hasta 5 veces.
- El registro de auditoría de la venta se escribe **después** del commit, no dentro de la transacción.

---

## Seguridad

- **Sesión:** el servidor verifica el usuario con `supabase.auth.getUser()` y toma el rol y el id interno de `app_metadata`, que solo el servidor puede escribir. El login (`app/api/auth/login/route.ts`) compara la contraseña con el hash bcrypt de la tabla `users` y sincroniza el usuario con Supabase Auth.
- **Permisos:** las rutas de API, salvo el login, revisan la sesión (`withAuth` en `lib/auth/guards.ts`), y las que cambian ventas, caja, productos o inventario revisan además el permiso del rol. Las páginas revisan la sesión en el servidor, y `proxy.ts` agrega encabezados de seguridad y bloquea rutas por rol.
- **RLS:** `supabase/migrations/001_rls_policies.sql` activa Row Level Security en las 14 tablas. La app escribe con la conexión de Prisma, que no pasa por RLS; las políticas protegen el acceso directo con la llave pública de Supabase.
- **Validación:** los cuerpos de login, caja, productos, ajustes de inventario y checkout se validan con Zod (`lib/validations/`).

---

## Empezar en local

**Requisitos:** Node.js 20 o más nuevo y un proyecto de Supabase (gratis). El login usa Supabase Auth, así que no basta con un PostgreSQL suelto para usar la app; para los tests, sí.

```bash
git clone https://github.com/dylanalexi5/abrigo-de-sion.git
cd abrigo-de-sion
cp .env.example .env        # completa las 5 variables con los datos de tu proyecto de Supabase
npm install                 # también genera el cliente de Prisma
npx prisma db push          # crea las tablas
npm run prisma:seed         # datos de prueba
npm run dev                 # http://localhost:3000
```

Después de `prisma db push`, corre en el SQL Editor de Supabase, en este orden: `supabase/migrations/001_rls_policies.sql`, `002_storage_buckets.sql` y `003_rol_desde_app_metadata.sql`.

El seed crea 2 usuarios, 5 productos con 10 variantes, 2 clientes, proveedores, compras y 30 ventas de ejemplo. No abre la caja.

| Rol | Correo | Contraseña |
| :--- | :--- | :--- |
| SUPERADMIN | `admin@abrigodesion.co` | `Admin2026!` |
| VENDEDOR | `vendedor@abrigodesion.co` | `Vend2026!` |

Son credenciales de desarrollo; el primer inicio de sesión de cada uno crea su usuario en Supabase Auth.

### Prueba de 5 minutos

1. Entra como `vendedor@abrigodesion.co`.
2. En **Caja**, abre la caja con base `50000`.
3. En **Punto de venta**, agrega *Ruana Clásica Cruzada* (Crudo, $85.000), pon un descuento de `8500` y cobra en **Efectivo**. El total queda en $76.500.
4. Vuelve a **Caja**: el efectivo esperado es `126500`. Cierra con ese conteo y queda **Cuadrada**.

---

## Tests

```bash
npm test
```

- **Unitarios** (siempre corren): sesión y login, permisos y validación del checkout, proxy y guard de la página del POS, y qué campos acepta cada `PATCH` de productos según el rol. Simulan Supabase y Prisma.
- **De integración** (corren si defines `TEST_DATABASE_URL`): el checkout contra PostgreSQL real, incluida la concurrencia, y las políticas RLS de `supabase/migrations`. Necesitan una base de datos desechable con `npx prisma db push` aplicado:

```bash
TEST_DATABASE_URL=postgresql://postgres@localhost:5432/abrigo_test npm test
```

El CI (`.github/workflows/tests.yml`) corre `tsc`, ESLint (sin errores ni avisos), los tests contra PostgreSQL 16 y `npm audit --omit=dev` en cada PR.

---

## Deudas conocidas

- 7 de las 11 opciones del menú son pantallas de "Próximamente". La página `/inventario` funciona pero no está en el menú.
- La alerta de stock bajo solo se crea con ajustes manuales; una venta que baja el stock del mínimo no la crea (el panel sí cuenta esos productos como stock crítico).
- El esquema se aplica con `prisma db push`; falta pasar a migraciones versionadas (`prisma migrate`).
- No hay Docker Compose; la base de datos de desarrollo es un proyecto de Supabase.

---

## Stack

- **Backend:** Next.js 16 (App Router, Route Handlers), Prisma 6, PostgreSQL (Supabase), Zod.
- **Frontend:** React 19, TypeScript, Tailwind CSS 4, componentes estilo shadcn/ui, Zustand (carrito), TanStack Query, React Hook Form, Recharts, Sonner.
- **Auth y archivos:** Supabase Auth y Supabase Storage.
- **Tests:** Vitest.
- **Despliegue:** Vercel.

## Licencia

MIT. Ver [LICENSE](LICENSE).
