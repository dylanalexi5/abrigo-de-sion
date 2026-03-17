import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  label?: string
  className?: string
}

export function LoadingSpinner({ 
  size = 'md', 
  label, 
  className 
}: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
  }

  return (
    <div className={cn("flex flex-col items-center justify-center gap-3", className)}>
      <Loader2 className={cn("animate-spin text-brand-secondary", sizeClasses[size])} />
      {label && <p className="text-sm text-muted-foreground font-medium">{label}</p>}
    </div>
  )
}

export function LoadingPage() {
  return (
    <div className="h-full w-full flex items-center justify-center min-h-[400px]">
      <LoadingSpinner size="lg" label="Cargando sistema..." />
    </div>
  )
}
