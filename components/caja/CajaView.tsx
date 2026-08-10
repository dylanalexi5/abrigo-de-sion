'use client'

import { useState, type FormEvent, type ReactNode } from 'react'
import PageHeader from '@/components/shared/PageHeader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Banknote, Lock, Unlock, Smartphone, CreditCard, ArrowLeftRight } from 'lucide-react'
import { useCajaEstado, useAbrirCaja, useCerrarCaja } from '@/hooks/caja/use-caja'
import { formatCOP, formatDateTime } from '@/lib/utils/format'

const STATUS_LABEL: Record<string, { label: string; className: string }> = {
  SIN_ABRIR: { label: 'Sin abrir hoy', className: 'bg-gray-100 text-gray-600' },
  ABIERTA: { label: 'Abierta', className: 'bg-green-100 text-green-700' },
  CUADRADA: { label: 'Cerrada · Cuadrada', className: 'bg-blue-100 text-blue-700' },
  DESCUADRADA: { label: 'Cerrada · Descuadrada', className: 'bg-amber-100 text-amber-700' },
  CERRADA: { label: 'Cerrada', className: 'bg-gray-100 text-gray-600' },
  ERROR: { label: 'Error al consultar', className: 'bg-red-100 text-red-700' },
}

export function CajaView() {
  const { data: caja, isLoading } = useCajaEstado()
  const abrirCaja = useAbrirCaja()
  const cerrarCaja = useCerrarCaja()

  const [openingBalance, setOpeningBalance] = useState('')
  const [closingBalance, setClosingBalance] = useState('')
  const [notes, setNotes] = useState('')

  const handleAbrir = (e: FormEvent) => {
    e.preventDefault()
    const value = Number(openingBalance)
    if (Number.isNaN(value) || value < 0) return
    abrirCaja.mutate(value, { onSuccess: () => setOpeningBalance('') })
  }

  const handleCerrar = (e: FormEvent) => {
    e.preventDefault()
    const value = Number(closingBalance)
    if (Number.isNaN(value) || value < 0) return
    cerrarCaja.mutate(
      { closing_balance: value, notes: notes || undefined },
      { onSuccess: () => { setClosingBalance(''); setNotes('') } }
    )
  }

  const statusInfo = STATUS_LABEL[caja?.status ?? 'SIN_ABRIR']

  return (
    <div className="space-y-6">
      <PageHeader
        title="Gestión de Caja"
        description="Apertura, cierre y arqueo de la caja del día."
        actions={
          !isLoading && caja && (
            <Badge className={`${statusInfo.className} border-none font-semibold px-3 py-1`}>
              {statusInfo.label}
            </Badge>
          )
        }
      />

      {isLoading ? (
        <Card className="max-w-xl">
          <CardContent className="p-6 space-y-3">
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-10 w-full" />
          </CardContent>
        </Card>
      ) : !caja?.isOpen ? (
        <Card className="max-w-xl border-brand-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-brand-primary">
              <Unlock className="h-5 w-5" />
              Abrir caja del día
            </CardTitle>
          </CardHeader>
          <CardContent>
            {caja?.status && caja.status !== 'SIN_ABRIR' && (
              <p className="text-sm text-muted-foreground mb-4">
                La caja de hoy ya fue cerrada ({statusInfo.label.toLowerCase()}). No puede reabrirse el mismo día.
              </p>
            )}
            <form onSubmit={handleAbrir} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="opening_balance">Base inicial en efectivo (COP)</Label>
                <Input
                  id="opening_balance"
                  type="number"
                  min={0}
                  step={1000}
                  placeholder="Ej: 50000"
                  value={openingBalance}
                  onChange={(e) => setOpeningBalance(e.target.value)}
                  disabled={caja?.status !== 'SIN_ABRIR' && !!caja?.status}
                  required
                />
              </div>
              <Button
                type="submit"
                disabled={abrirCaja.isPending || (!!caja?.status && caja.status !== 'SIN_ABRIR')}
                className="bg-brand-primary hover:bg-brand-primary/90"
              >
                {abrirCaja.isPending ? 'Abriendo...' : 'Abrir caja'}
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-4xl">
          <Card className="border-brand-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-brand-primary">
                <Banknote className="h-5 w-5" />
                Resumen del día
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Row label="Abierta desde" value={caja.opened_at ? formatDateTime(caja.opened_at) : '—'} />
              <Row label="Base inicial" value={formatCOP(caja.opening_balance ?? 0)} />
              <Row icon={<Banknote className="h-4 w-4 text-green-600" />} label="Ventas en efectivo" value={formatCOP(caja.totals?.efectivo ?? 0)} />
              <Row icon={<Smartphone className="h-4 w-4 text-purple-600" />} label="Ventas Nequi" value={formatCOP(caja.totals?.nequi ?? 0)} />
              <Row icon={<CreditCard className="h-4 w-4 text-blue-600" />} label="Ventas Bancolombia" value={formatCOP(caja.totals?.bancolombia ?? 0)} />
              <Row icon={<ArrowLeftRight className="h-4 w-4 text-slate-600" />} label="Transferencias" value={formatCOP(caja.totals?.transferencia ?? 0)} />
              <div className="border-t pt-3 flex justify-between items-center font-bold text-brand-primary">
                <span>Efectivo esperado en caja</span>
                <span>{formatCOP(caja.expected_cash_balance ?? 0)}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-brand-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-brand-primary">
                <Lock className="h-5 w-5" />
                Cerrar caja
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCerrar} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="closing_balance">Efectivo contado al cierre (COP)</Label>
                  <Input
                    id="closing_balance"
                    type="number"
                    min={0}
                    step={1000}
                    placeholder="Cuenta el efectivo físico en caja"
                    value={closingBalance}
                    onChange={(e) => setClosingBalance(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Notas (opcional)</Label>
                  <Textarea
                    id="notes"
                    placeholder="Observaciones del cierre..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    maxLength={500}
                  />
                </div>
                <Button type="submit" disabled={cerrarCaja.isPending} variant="destructive">
                  {cerrarCaja.isPending ? 'Cerrando...' : 'Cerrar caja'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

function Row({ label, value, icon }: { label: string; value: string; icon?: ReactNode }) {
  return (
    <div className="flex justify-between items-center text-sm">
      <span className="flex items-center gap-2 text-muted-foreground">{icon}{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  )
}
