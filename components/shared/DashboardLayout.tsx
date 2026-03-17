'use client'

import { ReactNode, useEffect } from 'react'
import { SessionUser } from '@/types/auth'
import { useAuthStore } from '@/stores/auth.store'
import Sidebar from '@/components/shared/Sidebar'
import Header from '@/components/shared/Header'
import ConfirmDialog from './ConfirmDialog'
import { toast } from 'sonner'

interface DashboardLayoutProps {
  children: ReactNode
  user: SessionUser
}

export default function DashboardLayout({ children, user }: DashboardLayoutProps) {
  const setUser = useAuthStore((state) => state.setUser)

  useEffect(() => {
    setUser(user)
    
    // Toast de bienvenida único por sesión de navegador
    const hasWelcomed = sessionStorage.getItem('welcome_toast_shown')
    if (!hasWelcomed) {
      toast.success(`Bienvenido, ${user.name}`, {
        description: `Has iniciado sesión como ${user.role.toLowerCase()}`,
      })
      sessionStorage.setItem('welcome_toast_shown', 'true')
    }
  }, [user, setUser])

  return (
    <div className="flex h-screen bg-brand-bg overflow-hidden">
      <Sidebar user={user} />
      <div className="flex flex-col flex-1 overflow-hidden">
        <Header user={user} />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto h-full">
            {children}
          </div>
        </main>
      </div>
      <ConfirmDialog />
    </div>
  )
}
