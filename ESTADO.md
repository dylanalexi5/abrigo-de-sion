# Estado del Proyecto: Abrigo de Sión

Este documento resume la implementación actual del ERP interno para "El Abrigo de Sión".

## 🚀 Infraestructura Base
- **Frontend**: Next.js 16.1.7 con App Router y Turbopack habilitado.
- **Base de Datos**: Supabase PostgreSQL con Prisma ORM (Preview Feature: driverAdapters).
- **Estilos**: Tailwind CSS v4 con paleta de marca integrada.
- **Componentes**: Base UI (Radix/Floating UI primitives) + shadcn/ui.

## 📂 Rutas y Páginas (`app/`)
### Autenticación (`(auth)/`)
- `login/`: **Funcional**. Implementa inicio de sesión con JWT persistente en cookies.
### Dashboard (`(dashboard)/`)
- `dashboard/`: **Placeholder**. Muestra KPIs básicos (estáticos) y estructura de tarjetas.
- `pos/`: **Funcional**. Punto de venta rápido con búsqueda, carrito y checkout.
- `productos/`: **Placeholder**. Estructura base para gestión de catálogo e inventario.
- `ventas/`: **Placeholder**. Estructura base para historial y facturación.
- `compras/`: **Placeholder**. Estructura base para pedidos y proveedores.
- `caja/`: **Placeholder**. Estructura base para arqueos y turnos.
- `reportes/`: **Placeholder**. Estructura base para analítica.
- `clientes/`: **Placeholder**. Estructura base para CRM.
- `inventario/`: **Placeholder**. Estructura base para stock físico.
- `configuracion/`: **Placeholder**. Estructura base para ajustes del sistema.

## 🛠️ APIs Implementadas (`app/api/`)
- `api/auth/`: Rutas de login, logout y perfil de usuario actual (`/me`).
- `api/caja/`: Endpoint para consultar el estado de la caja diaria.
- `api/alertas/`: Endpoint para notificaciones del sistema.
- `api/search/`: Endpoint de búsqueda global multientidad.

## 🧩 Componentes Disponibles (`components/`)
### Compartidos (`shared/`)
- `DashboardLayout`: Integración de Sidebar/Header con protección de rutas.
- `Sidebar`: Navegación dinámica filtrada por roles (SUPERADMIN, VENDEDOR, etc.).
- `Header`: Barra superior con breadcrumbs y selector de perfil.
- `DataTable`: Componente genérico con soporte para skeletons de carga.
- `ConfirmDialog`: Modal global de confirmación de acciones.
- `StatusBadge` y `CurrencyDisplay`: Formateadores visuales temáticos.
- `PageHeader`, `LoadingSpinner`, `EmptyState`.

## 🗃️ Modelo de Datos (Prisma)
- **Usuarios y Seguridad**: `User`, `AuditLog`.
- **Negocio**: `Product`, `ProductVariant`, `Supplier`, `Customer`.
- **Transacciones**: `Sale`, `SaleItem`, `Purchase`, `PurchaseItem`.
- **Operación**: `CashRegister`, `StockMovement`, `StoreSettings`, `SystemAlert`.

## ⚠️ Pendiente
- Implementación de lógica de negocio real en los módulos placeholder.
- Conexión de dashboards con KPIs reales desde la base de datos (✅ Implementado).
- Corrección de errores de hidratación detectados en el Header.
