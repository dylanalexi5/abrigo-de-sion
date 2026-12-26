'use client'

import React, { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { ProductCategory } from '@prisma/client'
import { productSchema, type ProductFormValues, type ProductPayload } from '@/lib/validations/products.schemas'
import type { ProductWithVariants } from '@/types/products'
import { generateSlug } from '@/lib/utils/products'
import { ImageUploader } from './ImageUploader'
import { VariantManager } from './VariantManager'
import { useCrearProducto, useActualizarProducto } from '@/hooks/productos/use-productos'
import { Loader2, Save } from 'lucide-react'

interface ProductFormProps {
  product?: ProductWithVariants | null // Para edición
  open: boolean
  onOpenChange: (open: boolean) => void
  userRole: string
}

export function ProductForm({ product, open, onOpenChange, userRole }: ProductFormProps) {
  const isEditing = !!product
  const canViewCosts = ['SUPERADMIN', 'ADMIN'].includes(userRole)
  
  const form = useForm<ProductFormValues, unknown, ProductPayload>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '',
      slug: '',
      description: '',
      spiritual_inspiration: '',
      category: 'RUANA' as ProductCategory,
      images: [] as string[],
      is_active: true,
      variants: [{
        size: '',
        color: '',
        sku: '',
        sale_price: 0,
        cost_price: 0,
        stock: 0,
        min_stock: 3,
        is_active: true
      }]
    }
  })

  useEffect(() => {
    if (product) {
      form.reset({
        name: product.name,
        slug: product.slug,
        description: product.description || '',
        spiritual_inspiration: product.spiritual_inspiration || '',
        category: product.category,
        images: product.images,
        is_active: product.is_active,
        variants: product.variants.map((v) => ({
          size: v.size,
          color: v.color,
          sku: v.sku,
          sale_price: v.sale_price,
          cost_price: v.cost_price,
          stock: v.stock,
          min_stock: v.min_stock,
          is_active: v.is_active
        }))
      })
    } else {
      form.reset()
    }
  }, [product, form])

  const { mutate: crear, isPending: creando } = useCrearProducto()
  const { mutate: actualizar, isPending: actualizando } = useActualizarProducto(product?.id)

  const onSubmit = (data: ProductPayload) => {
    if (isEditing) {
      actualizar(data, { onSuccess: () => onOpenChange(false) })
    } else {
      crear(data, { onSuccess: () => onOpenChange(false) })
    }
  }

  // Auto-slug (useWatch en vez de form.watch: compatible con React Compiler)
  const name = useWatch({ control: form.control, name: 'name' })
  const category = useWatch({ control: form.control, name: 'category' })
  useEffect(() => {
    if (!isEditing && name) {
      form.setValue('slug', generateSlug(name))
    }
  }, [name, isEditing, form])

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-[700px] overflow-y-auto bg-white">
        <SheetHeader>
          <SheetTitle className="text-2xl font-bold text-[#7B3F00]">
            {isEditing ? 'Editar Producto' : 'Nuevo Producto'}
          </SheetTitle>
          <SheetDescription>
            {isEditing ? 'Actualiza la información y variantes.' : 'Crea un nuevo producto con sus variantes iniciales.'}
          </SheetDescription>
        </SheetHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 py-6">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre del Producto</FormLabel>
                    <FormControl><Input placeholder="Ej: Ruana Tradicional" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Categoría</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Object.values(ProductCategory).map(cat => (
                          <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="slug"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Slug (URL)</FormLabel>
                  <FormControl><Input {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descripción</FormLabel>
                  <FormControl><Textarea placeholder="Detalles del producto..." {...field} value={field.value ?? ''} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="spiritual_inspiration"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Inspiración Espiritual</FormLabel>
                  <FormControl><Textarea placeholder="Mensaje o significado..." {...field} value={field.value ?? ''} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-4">
              <FormLabel>Imágenes (Máx 5)</FormLabel>
              <FormField
                control={form.control}
                name="images"
                render={({ field }) => (
                  <FormControl>
                    <ImageUploader 
                      value={field.value} 
                      onChange={field.onChange} 
                      productSlug={form.getValues('slug')} 
                    />
                  </FormControl>
                )}
              />
            </div>

            <div className="border-t pt-6">
              <VariantManager 
                control={form.control} 
                setValue={form.setValue}
                category={category}
                canViewCosts={canViewCosts}
              />
              {form.formState.errors.variants && (
                <p className="text-sm font-medium text-destructive mt-2">
                  {form.formState.errors.variants.message as string}
                </p>
              )}
            </div>

            <FormField
              control={form.control}
              name="is_active"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm bg-[#FAF7F2]">
                  <div className="space-y-0.5">
                    <FormLabel>Estado del Producto</FormLabel>
                    <div className="text-xs text-muted-foreground">Desactivar oculta el producto del catálogo y POS</div>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />

            <SheetFooter className="gap-2 sm:gap-0">
               <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button 
                type="submit" 
                className="bg-[#7B3F00] hover:bg-[#633200] text-white" 
                disabled={creando || actualizando}
              >
                {creando || actualizando ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
                {isEditing ? 'Guardar Cambios' : 'Crear Producto'}
              </Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  )
}
