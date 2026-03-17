import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface DashboardState {
  periodoSeleccionado: 'today' | 'week' | 'month' | 'year'
  setPeriodo: (periodo: 'today' | 'week' | 'month' | 'year') => void
  sidebarColapsado: boolean
  setSidebarColapsado: (collapsed: boolean) => void
  toggleSidebar: () => void
}

export const useDashboardStore = create<DashboardState>()(
  persist(
    (set) => ({
      periodoSeleccionado: 'month',
      setPeriodo: (periodo) => set({ periodoSeleccionado: periodo }),
      sidebarColapsado: false,
      setSidebarColapsado: (collapsed) => set({ sidebarColapsado: collapsed }),
      toggleSidebar: () => set((state) => ({ sidebarColapsado: !state.sidebarColapsado })),
    }),
    {
      name: 'dashboard-storage',
      partialize: (state) => ({ sidebarColapsado: state.sidebarColapsado }),
    }
  )
)
