'use client'

import React from 'react'
import { Plus, Trash2, Lock, Unlock, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { generateSKU, validateMargen } from '@/lib/utils/products'
import { ProductCategory } from '@prisma/client'
import { type Control, type UseFormSetValue, useFieldArray, useWatch } from 'react-hook-form'
import type { ProductFormValues, ProductPayload } from '@/lib/validations/products.schemas'

type ProductFormControl = Control<ProductFormValues, unknown, ProductPayload>
type VariantFormValues = ProductFormValues['variants'][number]

interface VariantManagerProps {
  control: ProductFormControl
  setValue: UseFormSetValue<ProductFormValues>
  category: ProductCategory
  canViewCosts: boolean
}

export function VariantManager({ control, setValue, category, canViewCosts }: VariantManagerProps) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'variants'
  })

  const addVariant = () => {
    append({
      size: '',
      color: '',
      sku: '',
      sale_price: 0,
      cost_price: 0,
      stock: 0,
      min_stock: 3,
      is_active: true
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-semibold text-[#7B3F00]">Variantes del Producto</h3>
        <Button 
          type="button" 
          variant="outline" 
          size="sm" 
          onClick={addVariant}
          className="border-[#C8A96E]/50 text-[#7B3F00] hover:bg-[#FAF7F2]"
        >
          <Plus className="h-4 w-4 mr-2" />
          Agregar Variante
        </Button>
      </div>

      <div className="border rounded-md border-[#C8A96E]/20 overflow-hidden">
        <Table>
          <TableHeader className="bg-[#FAF7F2]">
            <TableRow className="hover:bg-transparent border-[#C8A96E]/10">
              <TableHead className="w-[100px]">Talla</TableHead>
              <TableHead className="w-[150px]">Color</TableHead>
              <TableHead className="w-[180px]">SKU</TableHead>
              <TableHead className="w-[140px]">Precio Venta</TableHead>
              {canViewCosts && <TableHead className="w-[140px]">Precio Costo</TableHead>}
              <TableHead className="w-[100px]">Stock</TableHead>
              <TableHead className="w-[100px]">Min</TableHead>
              <TableHead className="w-[80px]">Estado</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {fields.map((field, index) => (
              <VariantRow 
                key={field.id}
                index={index}
                control={control}
                setValue={setValue}
                category={category}
                canViewCosts={canViewCosts}
                onRemove={() => remove(index)}
              />
            ))}
          </TableBody>
        </Table>
        {fields.length === 0 && (
          <div className="p-8 text-center text-muted-foreground bg-muted/5">
            No hay variantes agregadas. Al menos una es requerida.
          </div>
        )}
      </div>
    </div>
  )
}

interface VariantRowProps {
  index: number
  control: ProductFormControl
  setValue: UseFormSetValue<ProductFormValues>
  category: ProductCategory
  canViewCosts: boolean
  onRemove: () => void
}

function VariantRow({ index, control, setValue, category, canViewCosts, onRemove }: VariantRowProps) {
  const [skuLocked, setSkuLocked] = React.useState(true)
  
  const values: Partial<VariantFormValues> | undefined = useWatch({
    control,
    name: `variants.${index}`
  })

  const { size, color, sku, sale_price, cost_price } = values ?? {}

  // Auto-generation de SKU
  React.useEffect(() => {
    if (skuLocked && category && color && size) {
      const generated = generateSKU(category, color, size)
      if (generated !== sku) {
        setValue(`variants.${index}.sku`, generated)
      }
    }
  }, [category, color, size, skuLocked, index, setValue, sku])

  // Number(): mientras el campo no tiene valor llega undefined y validateMargen
  // se comporta igual con NaN
  const marginInfo = canViewCosts ? validateMargen(Number(sale_price), Number(cost_price)) : null

  return (
    <TableRow className="border-[#C8A96E]/10 group">
      <TableCell className="p-2">
        <Input 
          {...control.register(`variants.${index}.size`)} 
          placeholder="M, L, etc" 
          className="h-8 text-xs border-[#C8A96E]/20"
        />
      </TableCell>
      <TableCell className="p-2">
        <Input 
          {...control.register(`variants.${index}.color`)} 
          placeholder="Rojo" 
          className="h-8 text-xs border-[#C8A96E]/20"
        />
      </TableCell>
      <TableCell className="p-2">
        <div className="relative">
          <Input 
            {...control.register(`variants.${index}.sku`)} 
            placeholder="SKU" 
            readOnly={skuLocked}
            className={`h-8 text-xs pr-8 border-[#C8A96E]/20 ${skuLocked ? 'bg-muted/30' : ''}`}
          />
          <button 
            type="button"
            onClick={() => setSkuLocked(!skuLocked)}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-[#7B3F00] transition-colors"
          >
            {skuLocked ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
          </button>
        </div>
      </TableCell>
      <TableCell className="p-2">
        <div className="relative">
          <Input 
            type="number"
            {...control.register(`variants.${index}.sale_price`, { valueAsNumber: true })} 
            className="h-8 text-xs border-[#C8A96E]/20 pl-4"
          />
          <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground">$</span>
        </div>
      </TableCell>
      {canViewCosts && (
        <TableCell className="p-2">
          <div className="flex flex-col gap-1">
            <div className="relative">
              <Input 
                type="number"
                {...control.register(`variants.${index}.cost_price`, { valueAsNumber: true })} 
                className="h-8 text-xs border-[#C8A96E]/20 pl-4"
              />
              <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground">$</span>
            </div>
            {marginInfo && (
              <div className="flex items-center gap-1">
                <span className={`text-[10px] font-bold ${
                  !marginInfo.isValid ? 'text-red-500' : 
                  marginInfo.margen < 10 ? 'text-orange-500' :
                  marginInfo.margen >= 30 ? 'text-green-600' : 'text-orange-400'
                }`}>
                  {marginInfo.margen.toFixed(1)}% margen
                </span>
                {marginInfo.warning && (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger><AlertCircle className="h-2 w-2 text-orange-500" /></TooltipTrigger>
                      <TooltipContent><p className="text-[10px]">{marginInfo.warning}</p></TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}
              </div>
            )}
          </div>
        </TableCell>
      )}
      <TableCell className="p-2">
        <Input 
          type="number"
          {...control.register(`variants.${index}.stock`, { valueAsNumber: true })} 
          className="h-8 text-xs border-[#C8A96E]/20"
        />
      </TableCell>
      <TableCell className="p-2">
        <Input 
          type="number"
          {...control.register(`variants.${index}.min_stock`, { valueAsNumber: true })} 
          className="h-8 text-xs border-[#C8A96E]/20"
        />
      </TableCell>
      <TableCell className="p-2">
        <Switch 
          {...control.register(`variants.${index}.is_active`)} 
          onCheckedChange={(checked) => setValue(`variants.${index}.is_active`, checked)}
          checked={values?.is_active}
          className="scale-75 data-[state=checked]:bg-[#7B3F00]"
        />
      </TableCell>
      <TableCell className="p-2">
        <Button 
          type="button" 
          variant="ghost" 
          size="icon" 
          className="h-8 w-8 text-muted-foreground hover:text-red-500"
          onClick={onRemove}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </TableCell>
    </TableRow>
  )
}
