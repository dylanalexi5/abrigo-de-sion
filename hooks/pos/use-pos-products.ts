import { useQuery } from '@tanstack/react-query'
import { ProductVariant } from '@prisma/client'

export interface PosProduct extends ProductVariant {
  product: {
    name: string
    category: string
    images: string[]
  }
}

export function usePosProducts(query: string = '', category?: string) {
  return useQuery<PosProduct[]>({
    queryKey: ['pos', 'productos', query, category],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (query) params.append('q', query)
      if (category) params.append('category', category)
      
      const res = await fetch(`/api/pos/productos?${params.toString()}`)
      if (!res.ok) throw new Error('Error al cargar productos')
      const { data } = await res.json()
      return data
    },
    staleTime: 1000 * 60 * 5, // 5 minutos de cache
  })
}
