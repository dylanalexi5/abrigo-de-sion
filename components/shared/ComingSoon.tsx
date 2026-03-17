'use client'

import { LucideIcon, Rocket, Hammer } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface ComingSoonProps {
  titulo: string
  descripcion: string
  icono: LucideIcon
  tareaNumero: number
}

export default function ComingSoon({ titulo, descripcion, icono: Icono, tareaNumero }: ComingSoonProps) {
  return (
    <div className="h-full min-h-[70vh] flex items-center justify-center p-6">
      <Card className="max-w-md w-full p-12 text-center space-y-8 border-none shadow-none bg-transparent">
        <div className="relative mx-auto w-24 h-24">
          <div className="absolute inset-0 bg-brand-primary/10 rounded-3xl rotate-12 animate-pulse"></div>
          <div className="absolute inset-0 bg-white shadow-sm border border-brand-primary/20 rounded-3xl flex items-center justify-center">
            <Icono className="h-12 w-12 text-brand-primary" />
          </div>
        </div>

        <div className="space-y-3">
          <Badge className="bg-brand-secondary text-brand-primary font-bold px-4 py-1 border-none uppercase tracking-widest text-[10px]">
            PRÓXIMAMENTE
          </Badge>
          <h1 className="text-4xl font-bold text-gray-900 font-playfair tracking-tight">
            {titulo}
          </h1>
          <p className="text-gray-500 leading-relaxed text-balance">
            {descripcion}
          </p>
        </div>

        <div className="pt-8 border-t border-gray-100 flex flex-col items-center gap-4">
          <div className="flex items-center gap-2 text-sm font-bold text-brand-primary uppercase tracking-tighter">
            <Hammer className="h-4 w-4" />
            <span>Módulo en construcción</span>
          </div>
          <p className="text-[10px] text-gray-400 font-mono tracking-widest uppercase">
            ETAPA ACTUAL: TAREA {tareaNumero}/10
          </p>
          <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden max-w-[200px]">
             <div 
               className="bg-brand-primary h-full transition-all duration-1000" 
               style={{ width: `${(tareaNumero / 10) * 100}%` }}
             ></div>
          </div>
        </div>
      </Card>
    </div>
  )
}
