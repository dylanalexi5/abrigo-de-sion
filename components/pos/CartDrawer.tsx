'use client'

import { usePosStore } from '@/stores/pos.store'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { formatCOP } from '@/lib/utils/format'
import { Trash2, Minus, Plus, CreditCard } from 'lucide-react'
import Image from 'next/image'
import { useState } from 'react'
import CheckoutModal from './CheckoutModal'

export default function CartDrawer() {
  const { items, removeItem, updateQuantity, getSubtotal } = usePosStore()
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  
  const subtotal = getSubtotal()

  if (items.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-slate-400 gap-3">
        <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center border border-slate-100">
          <Trash2 className="w-6 h-6 opacity-20" />
        </div>
        <p className="text-sm font-medium">El carrito está vacío</p>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-white">
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {items.map((item) => (
            <div key={item.variantId} className="flex gap-3 group">
              {/* Mini Image */}
              <div className="relative w-16 h-16 rounded-lg bg-slate-100 overflow-hidden flex-shrink-0 border border-slate-100">
                {item.image ? (
                  <Image src={item.image} alt={item.name} fill className="object-cover" />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-slate-300">
                    <Plus className="w-4 h-4 rotate-45" />
                  </div>
                )}
              </div>

              {/* Info & Controls */}
              <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800 truncate line-clamp-1">{item.name}</h4>
                    <p className="text-[10px] text-slate-400 font-mono uppercase">{item.sku}</p>
                  </div>
                  <button 
                    onClick={() => removeItem(item.variantId)}
                    className="text-slate-300 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between mt-1">
                  <div className="flex items-center gap-2 bg-slate-50 rounded-lg p-1 border border-slate-100">
                    <button 
                      onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                      className="h-6 w-6 flex items-center justify-center rounded-md hover:bg-white hover:shadow-sm text-slate-600 transition-all active:scale-90"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="text-xs font-bold w-6 text-center text-slate-700">
                      {item.quantity}
                    </span>
                    <button 
                      onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                      className="h-6 w-6 flex items-center justify-center rounded-md hover:bg-white hover:shadow-sm text-slate-600 transition-all active:scale-90"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                  <span className="text-sm font-bold text-slate-900">
                    {formatCOP(item.price * item.quantity)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>

      {/* Footer / Summary */}
      <div className="p-4 border-t border-slate-100 bg-slate-50/50 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-slate-500 font-medium">Subtotal</span>
          <span className="text-lg font-black text-slate-900">{formatCOP(subtotal)}</span>
        </div>

        <Button 
          className="w-full h-12 text-base font-bold gap-2 shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
          onClick={() => setIsCheckoutOpen(true)}
        >
          <CreditCard className="w-5 h-5" />
          Procesar Pago
        </Button>
      </div>

      <CheckoutModal 
        isOpen={isCheckoutOpen} 
        onClose={() => setIsCheckoutOpen(false)} 
      />
    </div>
  )
}
