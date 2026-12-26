'use client'

import React, { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { DragDropContext, Droppable, Draggable, type DropResult } from '@hello-pangea/dnd'
import { X, Upload, Loader2, GripVertical } from 'lucide-react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { uploadProductImage } from '@/lib/supabase/storage'
import { toast } from 'sonner'

interface ImageUploaderProps {
  value: string[]
  onChange: (urls: string[]) => void
  productSlug: string
  maxImages?: number
  disabled?: boolean
}

export function ImageUploader({ 
  value, 
  onChange, 
  productSlug, 
  maxImages = 5,
  disabled 
}: ImageUploaderProps) {
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (value.length + acceptedFiles.length > maxImages) {
      toast.error(`Máximo ${maxImages} imágenes permitidas`)
      return
    }

    setIsUploading(true)
    setUploadProgress(0)

    try {
      const newUrls = [...value]
      for (let i = 0; i < acceptedFiles.length; i++) {
        const file = acceptedFiles[i]
        // Simular progreso ya que Supabase JS no da progreso nativo fácilmente
        setUploadProgress(((i + 0.5) / acceptedFiles.length) * 100)
        
        const { url } = await uploadProductImage(file, productSlug || 'new-product')
        newUrls.push(url)
        
        setUploadProgress(((i + 1) / acceptedFiles.length) * 100)
      }
      onChange(newUrls)
    } catch (error) {
      const message = error instanceof Error ? error.message : ''
      toast.error(message || 'Error al subir imágenes')
    } finally {
      setIsUploading(false)
      setUploadProgress(0)
    }
  }, [value, onChange, productSlug, maxImages])

  const removeImage = (index: number) => {
    const newUrls = [...value]
    newUrls.splice(index, 1)
    onChange(newUrls)
  }

  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return

    const items = Array.from(value)
    const [reorderedItem] = items.splice(result.source.index, 1)
    items.splice(result.destination.index, 0, reorderedItem)

    onChange(items)
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpeg', '.jpg', '.png', '.webp'] },
    disabled: disabled || isUploading || value.length >= maxImages,
    maxFiles: maxImages - value.length
  })

  return (
    <div className="space-y-4">
      <div 
        {...getRootProps()} 
        className={`border-2 border-dashed rounded-lg p-8 transition-colors text-center cursor-pointer
          ${isDragActive ? 'border-[#7B3F00] bg-[#FAF7F2]' : 'border-[#C8A96E]/20 hover:border-[#7B3F00]/50'}
          ${(disabled || value.length >= maxImages) ? 'opacity-50 cursor-not-allowed bg-muted' : ''}`}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center gap-2">
          {isUploading ? (
            <Loader2 className="h-10 w-10 text-[#7B3F00] animate-spin" />
          ) : (
            <Upload className="h-10 w-10 text-[#C8A96E]" />
          )}
          <p className="text-sm font-medium text-[#7B3F00]">
            {isDragActive ? 'Suelta las imágenes aquí' : 'Arrastra imágenes aquí o haz clic para seleccionar'}
          </p>
          <p className="text-xs text-muted-foreground">
            JPG, PNG o WEBP — Máximo 5MB — Máx. {maxImages} imágenes
          </p>
        </div>
      </div>

      {isUploading && (
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-medium">
            <span>Subiendo...</span>
            <span>{Math.round(uploadProgress)}%</span>
          </div>
          <Progress value={uploadProgress} className="h-1 bg-[#C8A96E]/20 [&>div]:bg-[#7B3F00]" />
        </div>
      )}

      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId="images" direction="horizontal">
          {(provided) => (
            <div 
              {...provided.droppableProps} 
              ref={provided.innerRef}
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4"
            >
              {value.map((url, index) => (
                <Draggable key={url} draggableId={url} index={index}>
                  {(provided) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      className="group relative aspect-square rounded-md overflow-hidden border border-[#C8A96E]/20 bg-muted"
                    >
                      <Image 
                        src={url} 
                        alt={`Product ${index + 1}`} 
                        fill 
                        className="object-cover"
                      />
                      
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <div {...provided.dragHandleProps} className="p-1 cursor-grab active:cursor-grabbing text-white">
                          <GripVertical className="h-5 w-5" />
                        </div>
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          className="h-8 w-8 rounded-full"
                          onClick={() => removeImage(index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>

                      {index === 0 && (
                        <div className="absolute top-1 left-1">
                          <Badge className="bg-[#7B3F00] text-white text-[10px] px-1 h-4">Principal</Badge>
                        </div>
                      )}
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
    </div>
  )
}
