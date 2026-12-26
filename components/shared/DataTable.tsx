import React from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface Column<T> {
  header: string
  id?: string
  accessorKey?: keyof T | string
  cell?: (item: T) => React.ReactNode
  className?: string
}

interface DataTableProps<T> {
  columns: Column<T>[]
  data: T[]
  isLoading?: boolean
  emptyState?: {
    icon: LucideIcon
    title: string
    description: string
  }
}

export function DataTable<T>({ 
  columns, 
  data, 
  isLoading, 
  emptyState 
}: DataTableProps<T>) {
  if (isLoading) {
    return (
      <div className="rounded-md border border-gray-100 bg-white">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {columns.map((col, i) => (
                <TableHead key={i} className={col.className}>
                  <Skeleton className="h-4 w-24" />
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i} className="hover:bg-transparent">
                {columns.map((_, j) => (
                  <TableCell key={j}>
                    <Skeleton className="h-4 w-full" />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    )
  }

  if (data.length === 0 && emptyState) {
    const { icon: Icon, title, description } = emptyState
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4 rounded-lg border-2 border-dashed border-gray-100 bg-gray-50/50">
        <div className="bg-white p-3 rounded-full shadow-sm mb-4">
          <Icon className="h-8 w-8 text-gray-300" />
        </div>
        <h3 className="text-lg font-medium text-gray-900">{title}</h3>
        <p className="text-sm text-gray-500 text-center mt-1 max-w-xs">{description}</p>
      </div>
    )
  }

  return (
    <div className="rounded-md border border-gray-100 bg-white shadow-sm overflow-hidden">
      <Table>
        <TableHeader className="bg-gray-50/50 font-serif">
          <TableRow className="hover:bg-transparent">
            {columns.map((col, i) => (
              <TableHead key={i} className={cn("font-semibold text-gray-600", col.className)}>
                {col.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((item, i) => (
            <TableRow key={i} className="hover:bg-brand-bg/20 transition-colors">
              {columns.map((col, j) => (
                <TableCell key={j} className={col.className}>
                  {col.cell 
                    ? col.cell(item) 
                    : (col.accessorKey ? String(item[col.accessorKey as keyof T] ?? '') : null)
                  }
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
