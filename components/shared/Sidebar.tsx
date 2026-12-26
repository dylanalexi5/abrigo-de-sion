'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  Receipt, 
  Truck, 
  Wallet, 
  Users, 
  BarChart3, 
  Settings,
  LogOut,
  ChevronRight,
  ChevronLeft,
  Mountain,
  Building2,
  Shield,
  type LucideIcon
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useUIStore } from '@/stores/ui.store'
import { useAuthStore } from '@/stores/auth.store'
import { useDashboardStore } from '@/stores/dashboard.store'
import type { SessionUser, UserRole } from '@/types/auth'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Sheet,
  SheetContent,
} from '@/components/ui/sheet'
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { useDashboardKpis } from '@/hooks/dashboard/use-dashboard-kpis'

interface SidebarProps {
  user: SessionUser
}

interface NavItemConfig {
  icon: LucideIcon
  label: string
  href: string
  roles: UserRole[]
}

const groups: { name: string; items: NavItemConfig[] }[] = [
  {
    name: 'Principal',
    items: [
      { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard', roles: ['SUPERADMIN', 'ADMIN'] },
      { icon: ShoppingCart, label: 'POS', href: '/pos', roles: ['SUPERADMIN', 'ADMIN', 'VENDEDOR'] },
      { icon: Receipt, label: 'Ventas', href: '/ventas', roles: ['SUPERADMIN', 'ADMIN', 'VENDEDOR', 'BODEGA'] },
    ]
  },
  {
    name: 'Inventario',
    items: [
      { icon: Package, label: 'Productos', href: '/productos', roles: ['SUPERADMIN', 'ADMIN', 'VENDEDOR', 'BODEGA'] },
      { icon: Truck, label: 'Compras', href: '/compras', roles: ['SUPERADMIN', 'ADMIN', 'BODEGA'] },
      { icon: Building2, label: 'Proveedores', href: '/proveedores', roles: ['SUPERADMIN', 'ADMIN', 'BODEGA'] },
    ]
  },
  {
    name: 'Operaciones',
    items: [
      { icon: Wallet, label: 'Caja', href: '/caja', roles: ['SUPERADMIN', 'ADMIN', 'VENDEDOR'] },
      { icon: Users, label: 'Clientes', href: '/clientes', roles: ['SUPERADMIN', 'ADMIN', 'VENDEDOR'] },
    ]
  },
  {
    name: 'Análisis',
    items: [
      { icon: BarChart3, label: 'Reportes', href: '/reportes', roles: ['SUPERADMIN', 'ADMIN'] },
    ]
  },
  {
    name: 'Sistema',
    items: [
      { icon: Settings, label: 'Configuración', href: '/configuracion', roles: ['SUPERADMIN'] },
      { icon: Shield, label: 'Auditoría', href: '/auditoria', roles: ['SUPERADMIN'] },
    ]
  }
]

export default function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname()
  const { sidebarColapsado: collapsed, toggleSidebar } = useDashboardStore()
  const mobileOpen = useUIStore((state) => state.mobileMenuOpen)
  const setMobileOpen = useUIStore((state) => state.setMobileMenuOpen)
  const logout = useAuthStore((state) => state.logout)
  const { data: kpis } = useDashboardKpis()

  const cajaAbierta = Boolean(kpis?.cajaHoy?.exists && kpis.cajaHoy.status === 'ABIERTA')
  const navContentProps = {
    collapsed,
    pathname,
    user,
    cajaAbierta,
    onLogout: logout,
    onMobileNavigate: () => setMobileOpen(false),
  }

  return (
    <>
      <aside className={cn(
        "hidden md:flex flex-col h-screen transition-all duration-500 ease-in-out relative border-r border-white/5 shadow-2xl z-40",
        collapsed ? "w-20" : "w-64"
      )}>
        <NavContent {...navContentProps} />
        <Button
          size="icon"
          variant="secondary"
          className="absolute -right-3 top-10 h-6 w-6 rounded-full border border-white/5 bg-brand-secondary text-brand-primary hover:bg-white hover:scale-110 shadow-lg z-50 transition-all duration-300"
          onClick={toggleSidebar}
        >
          {collapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
        </Button>
      </aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="p-0 border-none w-[280px]">
          <NavContent {...navContentProps} isMobile />
        </SheetContent>
      </Sheet>
    </>
  )
}

interface NavItemProps {
  item: NavItemConfig
  isMobile?: boolean
  collapsed: boolean
  pathname: string
  onMobileNavigate: () => void
}

function NavItem({ item, isMobile = false, collapsed, pathname, onMobileNavigate }: NavItemProps) {
  const isActive = pathname.startsWith(item.href)
  const content = (
    <Link
      href={item.href}
      onClick={() => isMobile && onMobileNavigate()}
      className={cn(
        "flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 group relative",
        isActive 
          ? "bg-white/10 text-white shadow-sm" 
          : "text-white/60 hover:bg-white/5 hover:text-white"
      )}
    >
      <item.icon className={cn(
        "h-5 w-5 shrink-0 transition-colors",
        isActive ? "text-brand-secondary" : "group-hover:text-brand-secondary"
      )} />
      {(!collapsed || isMobile) && <span className="text-sm font-medium tracking-wide">{item.label}</span>}
      {isActive && !collapsed && (
        <div className="absolute left-0 w-1 h-4 bg-brand-secondary rounded-r-full" />
      )}
    </Link>
  )

  if (collapsed && !isMobile) {
    return (
      <TooltipProvider delay={0}>
        <Tooltip>
          <TooltipTrigger render={content} />
          <TooltipContent side="right" className="bg-brand-primary border-white/10 text-white font-bold text-xs ring-1 ring-white/20">
            {item.label}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    )
  }

  return content
}

interface NavContentProps {
  isMobile?: boolean
  collapsed: boolean
  pathname: string
  user: SessionUser
  cajaAbierta: boolean
  onLogout: () => void
  onMobileNavigate: () => void
}

function NavContent({
  isMobile = false,
  collapsed,
  pathname,
  user,
  cajaAbierta,
  onLogout,
  onMobileNavigate,
}: NavContentProps) {
  return (
    <div className="flex flex-col h-full bg-brand-primary text-white selection:bg-brand-secondary/30 selection:text-white">
      {/* 1. LOGO */}
      <div className={cn(
        "flex items-center gap-3 p-6 pt-8 pb-4",
        (collapsed && !isMobile) ? "justify-center" : "justify-start"
      )}>
        <Mountain className="h-8 w-8 text-brand-secondary" />
        {(!collapsed || isMobile) && (
          <div className="flex flex-col">
            <span className="font-serif font-bold text-lg leading-tight tracking-tight">Abrigo de Sión</span>
            <span className="text-[9px] text-white/50 uppercase tracking-[0.2em] font-bold">ERP System</span>
          </div>
        )}
      </div>

      {/* 2. CAJA INDICATOR */}
      <div className={cn("px-4 mb-6", (collapsed && !isMobile) && "hidden")}>
        <div className="bg-black/20 rounded-xl p-3 border border-white/5">
          <div className="flex items-center justify-between mb-1">
             <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Estado Caja</span>
             {cajaAbierta ? (
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                </span>
             ) : (
                <span className="h-2 w-2 rounded-full bg-white/20"></span>
             )}
          </div>
          <p className="text-xs font-medium">
            {cajaAbierta ? "Caja Abierta" : "Caja Cerrada"}
          </p>
        </div>
      </div>

      {/* 3. NAVIGATION */}
      <ScrollArea className="flex-1 px-3">
        <div className="space-y-6 pb-6">
          {groups.map((group) => {
            const filteredItems = group.items.filter(i => i.roles.includes(user.role))
            if (filteredItems.length === 0) return null
            
            return (
              <div key={group.name} className="space-y-1">
                {(!collapsed || isMobile) && (
                  <h5 className="px-3 mb-2 text-[10px] font-bold text-white/30 uppercase tracking-[0.2em] px-3">
                    {group.name}
                  </h5>
                )}
                {filteredItems.map((item) => (
                  <NavItem
                    key={item.href}
                    item={item}
                    isMobile={isMobile}
                    collapsed={collapsed}
                    pathname={pathname}
                    onMobileNavigate={onMobileNavigate}
                  />
                ))}
              </div>
            )
          })}
        </div>
      </ScrollArea>

      {/* 4. FOOTER */}
      <div className="p-3 bg-black/10 border-t border-white/5 mt-auto">
        {(!collapsed || isMobile) && (
          <div className="flex items-center gap-3 px-3 py-3 mb-2 bg-white/5 rounded-xl border border-white/5">
            <div className="h-9 w-9 rounded-lg bg-brand-secondary flex items-center justify-center text-brand-primary font-bold">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex flex-col truncate">
              <span className="text-xs font-bold truncate leading-none mb-1">{user.name}</span>
              <span className="text-[10px] text-white/40 truncate uppercase font-mono">{user.role}</span>
            </div>
          </div>
        )}
        <Button
          variant="ghost"
          className={cn(
            "w-full justify-start text-white/60 hover:bg-white/10 hover:text-white gap-3 h-10 rounded-lg group",
            (collapsed && !isMobile) && "justify-center px-0"
          )}
          onClick={onLogout}
        >
          <LogOut className="h-5 w-5 transition-colors group-hover:text-red-400" />
          {(!collapsed || isMobile) && <span className="text-xs font-bold">Cerrar Sesión</span>}
        </Button>
      </div>
    </div>
  )
}
