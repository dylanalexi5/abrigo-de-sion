import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface ConfirmDialogConfig {
  title: string
  description: string
  variant?: 'default' | 'destructive'
  confirmText?: string
  cancelText?: string
  onConfirm: () => void | Promise<void>
}

interface UIStore {
  // Sidebar
  sidebarCollapsed: boolean
  toggleSidebar: () => void
  setSidebarCollapsed: (collapsed: boolean) => void
  
  // Mobile sheet
  mobileMenuOpen: boolean
  setMobileMenuOpen: (open: boolean) => void
  
  // Modal global de confirmación
  confirmDialog: ({ open: boolean; isLoading: boolean } & ConfirmDialogConfig) | null
  openConfirmDialog: (config: ConfirmDialogConfig) => void
  closeConfirmDialog: () => void
  setConfirmLoading: (loading: boolean) => void
}

export const useUIStore = create<UIStore>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
      
      mobileMenuOpen: false,
      setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),
      
      confirmDialog: null,
      openConfirmDialog: (config) => set({ 
        confirmDialog: { ...config, open: true, isLoading: false } 
      }),
      closeConfirmDialog: () => set({ confirmDialog: null }),
      setConfirmLoading: (loading) => set((state) => ({
        confirmDialog: state.confirmDialog ? { ...state.confirmDialog, isLoading: loading } : null
      })),
    }),
    {
      name: 'ui-store',
      partialize: (state) => ({ sidebarCollapsed: state.sidebarCollapsed }),
    }
  )
)
