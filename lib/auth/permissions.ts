import { UserRole } from '@/types/auth'

export const PERMISSIONS: Record<string, Record<string, UserRole[]>> = {
  productos: {
    ver: ['SUPERADMIN', 'ADMIN', 'VENDEDOR', 'BODEGA'],
    crear: ['SUPERADMIN', 'ADMIN'],
    editar: ['SUPERADMIN', 'ADMIN'],
    editar_stock: ['SUPERADMIN', 'ADMIN', 'BODEGA'],
    ver_costos: ['SUPERADMIN', 'ADMIN', 'BODEGA'],
  },
  ventas: {
    ver: ['SUPERADMIN', 'ADMIN', 'VENDEDOR'],
    crear: ['SUPERADMIN', 'ADMIN', 'VENDEDOR'],
    anular: ['SUPERADMIN', 'ADMIN'],
    ver_todas: ['SUPERADMIN', 'ADMIN'],
    ver_costos: ['SUPERADMIN', 'ADMIN'],
  },
  compras: {
    ver: ['SUPERADMIN', 'ADMIN', 'BODEGA'],
    crear: ['SUPERADMIN', 'ADMIN', 'BODEGA'],
    editar: ['SUPERADMIN', 'ADMIN'],
  },
  caja: {
    ver: ['SUPERADMIN', 'ADMIN', 'VENDEDOR'],
    abrir: ['SUPERADMIN', 'ADMIN', 'VENDEDOR'],
    cerrar: ['SUPERADMIN', 'ADMIN', 'VENDEDOR'],
    ver_todo: ['SUPERADMIN', 'ADMIN'],
  },
  reportes: {
    ver: ['SUPERADMIN', 'ADMIN'],
  },
  clientes: {
    ver: ['SUPERADMIN', 'ADMIN', 'VENDEDOR'],
    crear: ['SUPERADMIN', 'ADMIN', 'VENDEDOR'],
    editar: ['SUPERADMIN', 'ADMIN', 'VENDEDOR'],
  },
  proveedores: {
    ver: ['SUPERADMIN', 'ADMIN', 'BODEGA'],
    crear: ['SUPERADMIN', 'ADMIN'],
    editar: ['SUPERADMIN', 'ADMIN'],
  },
  usuarios: {
    ver: ['SUPERADMIN'],
    gestionar: ['SUPERADMIN'],
  },
  configuracion: {
    ver: ['SUPERADMIN'],
    editar: ['SUPERADMIN'],
  },
  auditoria: {
    ver: ['SUPERADMIN'],
  }
}

export function hasPermission(role: UserRole, resource: string, action: string): boolean {
  return PERMISSIONS[resource]?.[action]?.includes(role) ?? false
}

export function requirePermission(role: UserRole, resource: string, action: string): void {
  if (!hasPermission(role, resource, action)) {
    throw new Error('FORBIDDEN')
  }
}
