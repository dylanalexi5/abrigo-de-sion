import * as React from 'react'
import { useState } from 'react'
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter,
  DialogDescription
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { usePosStore } from '@/stores/pos.store'
import { formatCOP } from '@/lib/utils/format'
import { toast } from 'sonner'
import { 
  CreditCard, 
  Banknote, 
  Smartphone, 
  ArrowRight, 
  CheckCircle2, 
  Loader2,
  Tag,
  User as UserIcon,
  type LucideIcon
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { CheckoutInput } from '@/lib/validations/pos.schemas'

interface CheckoutModalProps {
  isOpen: boolean
  onClose: () => void
}

const PAYMENT_METHODS: {
  id: CheckoutInput['paymentMethod']
  label: string
  icon: LucideIcon
  color: string
  bg: string
}[] = [
  { id: 'EFECTIVO', label: 'Efectivo', icon: Banknote, color: 'text-green-600', bg: 'bg-green-50' },
  { id: 'NEQUI', label: 'Nequi', icon: Smartphone, color: 'text-purple-600', bg: 'bg-purple-50' },
  { id: 'BANCOLOMBIA', label: 'Bancolombia', icon: CreditCard, color: 'text-blue-600', bg: 'bg-blue-50' },
  { id: 'TRANSFERENCIA', label: 'Transferencia', icon: CreditCard, color: 'text-slate-600', bg: 'bg-slate-50' },
]

export default function CheckoutModal({ isOpen, onClose }: CheckoutModalProps) {
  const { 
    items, 
    paymentMethod, 
    setPaymentMethod, 
    discountAmount, 
    setDiscount,
    getTotal,
    getSubtotal,
    clearCart,
    notes,
    setNotes
  } = usePosStore()

  const [isProcessing, setIsProcessing] = useState(false)
  const subtotal = getSubtotal()
  const total = getTotal()

  const handleCheckout = async () => {
    setIsProcessing(true)
    try {
      const res = await fetch('/api/pos/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map(i => ({ variantId: i.variantId, quantity: i.quantity })),
          paymentMethod,
          discountAmount,
          notes
        })
      })

      const data = await res.json()

      if (!res.ok) throw new Error(data.error || 'Error al procesar venta')

      toast.success('¡Venta Exitosa!', {
        description: `Factura ${data.data.invoice_number} generada correctamente.`,
        icon: React.createElement(CheckCircle2, { className: "h-5 w-5 text-green-500" })
      })

      clearCart()
      onClose()
    } catch (err) {
      toast.error('Error', { description: err instanceof Error ? err.message : undefined })
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden border-none shadow-2xl">
        <DialogHeader className="p-6 bg-slate-900 text-white">
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-primary" />
            Finalizar Venta
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            Completa los detalles del pago para generar la factura.
          </DialogDescription>
        </DialogHeader>

        <div className="p-6 space-y-6">
          {/* Método de Pago */}
          <div className="space-y-3">
            <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Método de Pago</Label>
            <div className="grid grid-cols-2 gap-3">
              {PAYMENT_METHODS.map((method) => {
                const Icon = method.icon
                const isActive = paymentMethod === method.id
                return (
                  <button
                    key={method.id}
                    onClick={() => setPaymentMethod(method.id)}
                    className={cn(
                      "flex items-center gap-3 p-4 rounded-xl border-2 transition-all text-left",
                      isActive 
                        ? "border-primary bg-primary/5 shadow-md" 
                        : "border-slate-100 hover:border-slate-200"
                    )}
                  >
                    <div className={cn("p-2 rounded-lg", method.bg, method.color)}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">{method.label}</p>
                      <p className="text-[10px] text-slate-400">Seleccionar</p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Descuentos y Notas */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <Tag className="w-3 h-3" /> Descuento
              </Label>
              <Input 
                type="number" 
                placeholder="$ 0.00"
                className="h-10 border-slate-200"
                value={discountAmount || ''}
                onChange={(e) => setDiscount(Number(e.target.value), 'Descuento manual')}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <UserIcon className="w-3 h-3" /> Notas
              </Label>
              <Input 
                placeholder="Obs. de venta..." 
                className="h-10 border-slate-200"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          {/* Resumen Final */}
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2">
            <div className="flex justify-between text-sm text-slate-500">
              <span>Subtotal</span>
              <span>{formatCOP(subtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-sm text-red-500 font-medium">
                <span>Descuento</span>
                <span>- {formatCOP(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-xl font-black text-slate-900 pt-2 border-t border-slate-200">
              <span>Total a Cobrar</span>
              <span className="text-primary">{formatCOP(total)}</span>
            </div>
          </div>
        </div>

        <DialogFooter className="p-6 bg-slate-50/50 border-t border-slate-100 sm:justify-between items-center">
          <Button variant="ghost" onClick={onClose} disabled={isProcessing} className="text-slate-500 hover:bg-slate-200">
            Cancelar
          </Button>
          <Button 
            className="h-12 px-8 text-base font-bold gap-2 min-w-[180px]"
            onClick={handleCheckout}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                Confirmar Venta
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
