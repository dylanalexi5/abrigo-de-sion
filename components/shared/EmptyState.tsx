import { LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description?: string
  action?: {
    label: string
    onClick: () => void
  }
}

export function EmptyState({ 
  icon: Icon, 
  title, 
  description, 
  action 
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center rounded-xl bg-gray-50/50 border-2 border-dashed border-gray-100">
      <div className="bg-white p-4 rounded-2xl shadow-sm mb-5">
        <Icon className="h-10 w-10 text-gray-300" />
      </div>
      <h3 className="text-xl font-serif font-bold text-gray-900">{title}</h3>
      {description && (
        <p className="mt-2 text-sm text-gray-500 max-w-sm mx-auto leading-relaxed">
          {description}
        </p>
      )}
      {action && (
        <Button 
          onClick={action.onClick} 
          className="mt-6 bg-brand-primary hover:bg-brand-primary/90 text-white rounded-xl"
        >
          {action.label}
        </Button>
      )}
    </div>
  )
}
