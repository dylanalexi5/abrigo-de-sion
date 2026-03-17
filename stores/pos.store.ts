import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface CartItem {
  variantId: string
  name: string
  sku: string
  size: string
  color: string
  price: number
  quantity: number
  stock: number
  image?: string
}

interface PosState {
  items: CartItem[]
  selectedCustomerId: string | null
  selectedCustomerName: string | null
  paymentMethod: 'EFECTIVO' | 'NEQUI' | 'BANCOLOMBIA' | 'TRANSFERENCIA' | 'MIXTO'
  discountAmount: number
  discountReason: string
  notes: string

  // Actions
  addItem: (item: CartItem) => void
  removeItem: (variantId: string) => void
  updateQuantity: (variantId: string, quantity: number) => void
  setCustomer: (id: string | null, name?: string | null) => void
  setPaymentMethod: (method: PosState['paymentMethod']) => void
  setDiscount: (amount: number, reason: string) => void
  setNotes: (notes: string) => void
  clearCart: () => void

  // Computed
  getSubtotal: () => number
  getTotal: () => number
}

export const usePosStore = create<PosState>()(
  persist(
    (set, get) => ({
      items: [],
      selectedCustomerId: null,
      selectedCustomerName: null,
      paymentMethod: 'EFECTIVO',
      discountAmount: 0,
      discountReason: '',
      notes: '',

      addItem: (newItem) => {
        set((state) => {
          const existing = state.items.find((i) => i.variantId === newItem.variantId)
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.variantId === newItem.variantId
                  ? { ...i, quantity: Math.min(i.quantity + newItem.quantity, i.stock) }
                  : i
              ),
            }
          }
          return { items: [...state.items, newItem] }
        })
      },

      removeItem: (variantId) => {
        set((state) => ({
          items: state.items.filter((i) => i.variantId !== variantId),
        }))
      },

      updateQuantity: (variantId, quantity) => {
        set((state) => ({
          items: state.items.map((i) =>
            i.variantId === variantId ? { ...i, quantity: Math.max(1, Math.min(quantity, i.stock)) } : i
          ),
        }))
      },

      setCustomer: (id, name) => set({ selectedCustomerId: id, selectedCustomerName: name || null }),
      
      setPaymentMethod: (method) => set({ paymentMethod: method }),
      
      setDiscount: (amount, reason) => set({ discountAmount: amount, discountReason: reason }),
      
      setNotes: (notes) => set({ notes }),

      clearCart: () => set({ 
        items: [], 
        selectedCustomerId: null, 
        selectedCustomerName: null,
        discountAmount: 0,
        discountReason: '',
        notes: ''
      }),

      getSubtotal: () => {
        return get().items.reduce((acc, item) => acc + item.price * item.quantity, 0)
      },

      getTotal: () => {
        return get().getSubtotal() - get().discountAmount
      },
    }),
    {
      name: 'pos-storage',
      // Solo persistir el carrito si el usuario quiere, 
      // pero por ahora persistimos todo para evitar pérdida de datos en recargas accidentales.
    }
  )
)
