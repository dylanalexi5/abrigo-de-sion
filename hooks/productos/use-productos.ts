import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { ProductWithVariants } from '@/types/products'

export function useProductos(filters?: any) {
  return useQuery({
    queryKey: ['productos', filters],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined) params.append(key, String(value))
        })
      }
      const res = await fetch(`/api/productos?${params.toString()}`)
      if (!res.ok) throw new Error('Error al cargar productos')
      const json = await res.json()
      return json
    },
    staleTime: 1000 * 60 * 2, // 2 minutos
  })
}

export function useProducto(id: string) {
  return useQuery({
    queryKey: ['productos', id],
    queryFn: async () => {
      const res = await fetch(`/api/productos/${id}`)
      if (!res.ok) throw new Error('Error al cargar el producto')
      const json = await res.json()
      return json.data
    },
    enabled: !!id,
  })
}

export function useCrearProducto() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch('/api/productos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Error al crear producto')
      }
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['productos'] })
      toast.success('Producto creado exitosamente')
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}

export function useActualizarProducto(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch(`/api/productos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Error al actualizar producto')
      }
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['productos'] })
      queryClient.invalidateQueries({ queryKey: ['productos', id] })
      toast.success('Producto actualizado exitosamente')
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}

export function useDesactivarProducto() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/productos/${id}`, {
        method: 'DELETE',
      })
      if (!res.ok) throw new Error('Error al desactivar producto')
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['productos'] })
      toast.success('Producto desactivado')
    },
  })
}
