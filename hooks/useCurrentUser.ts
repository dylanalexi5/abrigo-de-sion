'use client'

import { useAuthStore } from '@/stores/auth.store'

export function useCurrentUser() {
  const user = useAuthStore(state => state.user)
  const hasPermission = useAuthStore(state => state.hasPermission)
  const canViewCosts = useAuthStore(state => state.canViewCosts)
  const logout = useAuthStore(state => state.logout)

  return {
    user,
    role: user?.role ?? null,
    isAuthenticated: user !== null,
    hasPermission,
    canViewCosts: canViewCosts(),
    isSuperAdmin: user?.role === 'SUPERADMIN',
    isAdmin: user?.role === 'ADMIN' || user?.role === 'SUPERADMIN',
    isVendedor: user?.role === 'VENDEDOR',
    isBodega: user?.role === 'BODEGA',
    logout,
  }
}
