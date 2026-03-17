import type { Prisma } from '@prisma/client'

export type UserRole = 'SUPERADMIN' | 'ADMIN' | 'VENDEDOR' | 'BODEGA'

export interface SessionUser {
  id: string
  name: string
  email: string
  role: UserRole
}

export interface AuthSession {
  user: SessionUser
  expiresAt: string
}

export interface ApiError {
  error: string
  code?: string
  details?: unknown
}

export interface ApiSuccess<T> {
  data: T
  message?: string
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  totalPages: number
  limit: number
}
