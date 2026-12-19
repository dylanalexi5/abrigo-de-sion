# Estado del proyecto

Revisado contra el código el 19 de diciembre de 2026. "Funcional" quiere decir que la página llama a rutas de API con lógica real sobre la base de datos; "Próximamente" quiere decir que la página solo muestra el componente `ComingSoon`.

## Páginas (`app/(dashboard)/`)

| Página | Estado | Vista y API |
| :--- | :--- | :--- |
| `dashboard` | Funcional | `DashboardView` → `/api/dashboard/*` (KPIs, ventas diarias, por categoría, métodos de pago, top productos, alertas) |
| `pos` | Funcional | `PosContainer` → `/api/pos/productos`, `/api/pos/checkout` |
| `productos` | Funcional | `ProductosView` → `/api/productos`, variantes, imagen en Supabase Storage |
| `inventario` | Funcional, sin enlace en el menú | `InventarioView` → `/api/inventario/movimientos`, `/api/inventario/ajuste` |
| `caja` | Funcional | `CajaView` → `/api/caja/estado`, `/abrir`, `/cerrar` |
| `ventas` | Próximamente | — |
| `compras` | Próximamente | — |
| `proveedores` | Próximamente | — |
| `clientes` | Próximamente | — |
| `reportes` | Próximamente | — |
| `configuracion` | Próximamente | — |
| `auditoria` | Próximamente | Los registros sí se guardan en `audit_logs` |

## Autenticación

- Login con contraseña contra el hash bcrypt de `users` (Prisma) y sincronización con Supabase Auth (`app/api/auth/login`).
- Rol e id interno en `app_metadata`; el servidor verifica con `getUser()` (`lib/auth/session.ts`, `proxy.ts`).

## Base de datos

- Esquema en `prisma/schema.prisma`, aplicado con `prisma db push` (todavía sin migraciones versionadas).
- RLS: `supabase/migrations/001_rls_policies.sql` (14 tablas) y `003_rol_desde_app_metadata.sql` para bases que ya tenían la 001.
- Storage: `002_storage_buckets.sql`.

## Calidad

- Tests con Vitest (`npm test`): unitarios y de integración contra PostgreSQL (`TEST_DATABASE_URL`).
- CI en GitHub Actions: `tsc`, tests y `npm audit --omit=dev`.
- `npx eslint .` todavía reporta problemas heredados.
