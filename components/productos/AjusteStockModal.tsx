'use client'

import React, { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { AlertCircle, ArrowRight, Loader2 } from 'lucide-react'
import { useAjustarStock } from '@/hooks/inventario/use-inventario'
import { VariantWithProduct } from '@/types/products'

interface AjusteStockModalProps {
  variant: VariantWithProduct | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AjusteStockModal({ variant, open, onOpenChange }: AjusteStockModalProps) {
  const [quantityChange, setQuantityChange] = useState<number>(0)
  const [reason, setReason] = useState('')
  const { mutate: ajustar, isPending } = useAjustarStock()

  if (!variant) return null

  const currentStock = variant.stock
  const afterStock = currentStock + (quantityChange || 0)
  const isNegative = afterStock < 0
  const isLowStock = afterStock <= variant.min_stock && afterStock > 0

  const handleConfirm = () => {
    if (quantityChange === 0) return
    if (!reason || reason.length < 5) return

    ajustar({
      variant_id: variant.id,
      quantity_change: quantityChange,
      reason
    }, {
      onSuccess: () => {
        onOpenChange(false)
        setQuantityChange(0)
        setReason('')
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="text-[#7B3F00]">Ajustar Stock Manual</DialogTitle>
          <p className="text-sm text-muted-foreground">
            {variant.product.name} - {variant.color} / {variant.size}
          </p>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="flex items-center justify-between p-3 bg-[#FAF7F2] rounded-lg border border-[#C8A96E]/20">
            <div className="text-center flex-1">
              <p className="text-xs text-muted-foreground uppercase font-bold">Actual</p>
              <p className="text-2xl font-bold text-[#7B3F00]">{currentStock}</p>
            </div>
            <ArrowRight className="h-5 w-5 text-[#C8A96E]/50" />
            <div className="text-center flex-1">
              <p className="text-xs text-muted-foreground uppercase font-bold">Después</p>
              <p className={`text-2xl font-bold ${isNegative ? 'text-red-500' : isLowStock ? 'text-orange-500' : 'text-green-600'}`}>
                {afterStock}
              </p>
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="quantity">Cantidad a ajustar (+/-)</Label>
            <Input
              id="quantity"
              type="number"
              placeholder="Ej: 5 para aumentar, -3 para disminuir"
              value={quantityChange || ''}
              onChange={(e) => setQuantityChange(parseInt(e.target.value) || 0)}
              className="border-[#C8A96E]/30"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="reason">Motivo del ajuste</Label>
            <Textarea
              id="reason"
              placeholder="Describe por qué se realiza el ajuste..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="border-[#C8A96E]/30 min-h-[80px]"
            />
          </div>

          {isNegative && (
            <Alert variant="destructive" className="py-2">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-xs">
                El stock no puede ser negativo.
              </AlertDescription>
            </Alert>
          )}

          {isLowStock && !isNegative && (
            <Alert className="py-2 border-orange-200 bg-orange-50 text-orange-800">
              <AlertCircle className="h-4 w-4 text-orange-500" />
              <AlertDescription className="text-xs">
                Quedará en zona de stock crítico.
              </AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button 
            onClick={handleConfirm} 
            disabled={quantityChange === 0 || !reason || reason.length < 5 || isNegative || isPending}
            className="bg-[#7B3F00] hover:bg-[#633200] text-white"
          >
            {isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Confirmar Ajuste
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
