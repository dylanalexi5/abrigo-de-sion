'use client'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Loader2 } from 'lucide-react'
import { useUIStore } from '@/stores/ui.store'

// Nota: se requiere instalar alert-dialog de shadcn
export default function ConfirmDialog() {
  const confirmDialog = useUIStore((state: any) => state.confirmDialog)
  const closeConfirmDialog = useUIStore((state: any) => state.closeConfirmDialog)

  if (!confirmDialog) return null

  const {
    open,
    title,
    description,
    variant = 'default',
    confirmText = 'Confirmar',
    cancelText = 'Cancelar',
    onConfirm,
    isLoading,
  } = confirmDialog

  const handleConfirm = async () => {
    try {
      await onConfirm()
      closeConfirmDialog()
    } catch (error) {
      console.error('Confirm Dialog Error:', error)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={(val) => !val && closeConfirmDialog()}>
      <AlertDialogContent className="rounded-2xl border-none shadow-2xl">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-xl font-serif text-brand-primary">
            {title}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-gray-500">
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-2 sm:gap-0">
          <AlertDialogCancel 
            variant="ghost" 
            className="rounded-xl" 
            disabled={isLoading}
          >
            {cancelText}
          </AlertDialogCancel>
          <AlertDialogAction
            variant={variant === 'destructive' ? 'destructive' : 'default'}
            className="rounded-xl min-w-[100px]"
            onClick={(e) => {
              e.preventDefault()
              handleConfirm()
            }}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Procesando...
              </>
            ) : (
              confirmText
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
