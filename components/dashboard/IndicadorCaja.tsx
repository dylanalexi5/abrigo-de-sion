'use client'

import { Wallet, ArrowRight, CheckCircle2, History } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatCOP } from '@/lib/utils/format'
import { cn } from '@/lib/utils'
import Link from 'next/link'

interface IndicadorCajaProps {
  caja: {
    exists: boolean
    status?: string
    saldoEsperado?: number
  }
}

export default function IndicadorCaja({ caja }: IndicadorCajaProps) {
  const isOpen = caja.exists && caja.status === 'ABIERTA'

  return (
    <Card className="p-4 border-gray-100 shadow-sm bg-white overflow-hidden relative group">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 p-2 opacity-5 scale-150 rotate-12 transition-transform group-hover:scale-[2] group-hover:rotate-0 translate-x-4 -translate-y-4">
        <Wallet className="h-24 w-24 text-brand-primary" />
      </div>

      <div className="flex flex-col md:flex-row items-center justify-between gap-4 relative z-10">
        <div className="flex items-center gap-4">
          <div className={cn(
            "h-12 w-12 rounded-xl flex items-center justify-center shadow-sm",
            isOpen ? "bg-green-50 text-green-600" : "bg-gray-50 text-gray-400"
          )}>
            <Wallet className="h-6 w-6" />
          </div>
          
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-bold text-gray-900 leading-none">Caja Diario</h4>
              {isOpen ? (
                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-green-50">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                  </span>
                  <span className="text-[10px] font-bold text-green-700 uppercase">ABIERTA</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-gray-100">
                  <span className="h-2 w-2 rounded-full bg-gray-400"></span>
                  <span className="text-[10px] font-bold text-gray-500 uppercase font-sans">
                    {caja.exists ? caja.status : 'SIN ABRIR'}
                  </span>
                </div>
              )}
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Control de ingresos efectivos y cierres de jornada
            </p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center gap-6">
          {isOpen && (
            <div className="flex flex-col items-end">
              <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Saldo en Caja</span>
              <span className="text-lg font-bold text-brand-primary tracking-tight">
                {formatCOP(caja.saldoEsperado || 0)}
              </span>
            </div>
          )}

          <div className="flex items-center gap-2">
            {!isOpen ? (
              <Button className="bg-brand-primary hover:bg-brand-primary/90 text-white rounded-lg px-6">
                <Link href="/caja" className="flex items-center">
                  Abrir Caja
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            ) : (
              <div className="flex items-center gap-2">
                <Button variant="outline" className="border-gray-200 hover:bg-gray-50 rounded-lg">
                  <Link href="/caja" className="flex items-center">
                    <History className="mr-2 h-4 w-4 text-gray-400" />
                    Historial
                  </Link>
                </Button>
                <Button className="bg-brand-primary hover:bg-brand-primary/90 text-white rounded-lg">
                  <Link href="/caja" className="flex items-center">
                    Cerrar Caja
                    <CheckCircle2 className="ml-2 h-4 w-4 text-white" />
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  )
}
