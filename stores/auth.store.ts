import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { SessionUser, UserRole } from '@/types/auth'
import { hasPermission } from '@/lib/auth/permissions'

interface AuthStore {
  user: SessionUser | null
  isLoading: boolean
  setUser: (user: SessionUser | null) => void
  setLoading: (loading: boolean) => void
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
  isAuthenticated: () => boolean
  hasPermission: (resource: string, action: string) => boolean
  canViewCosts: () => boolean
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      isLoading: false,
      setUser: (user) => set({ user }),
      setLoading: (isLoading) => set({ isLoading }),
      logout: async () => {
        try {
          await fetch('/api/auth/logout', { method: 'POST' })
        } catch (error) {
          console.error('Error during logout:', error)
        }
        set({ user: null })
        window.location.href = '/login'
      },
      refreshUser: async () => {
        set({ isLoading: true })
        try {
          const res = await fetch('/api/auth/me')
          if (res.ok) {
            const { data } = await res.json()
            set({ user: data.user })
          } else {
            // Si /me falla, probablemente la sesión expiró
            set({ user: null })
          }
        } catch (error) {
          console.error('Error refreshing user:', error)
          set({ user: null })
        } finally {
          set({ isLoading: false })
        }
      },
      isAuthenticated: () => get().user !== null,
      hasPermission: (resource, action) => {
        const user = get().user
        if (!user) return false
        return hasPermission(user.role as UserRole, resource, action)
      },
      canViewCosts: () => {
        const role = get().user?.role
        return ['SUPERADMIN', 'ADMIN', 'BODEGA'].includes(role ?? '')
      },
    }),
    {
      name: 'auth-store',
      partialize: (state) => ({ user: state.user }),
    }
  )
)
