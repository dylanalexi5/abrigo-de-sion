import { NextResponse } from 'next/server'
import { getSession } from './session'
import { hasPermission } from './permissions'
import { UserRole } from '@/types/auth'

type HandlerContext = {
  user: { id: string; name: string; email: string; role: UserRole }
  params: any
}

type AuthOptions = {
  requiredRole?: UserRole[]
  resource?: string
  action?: string
}

export function withAuth(
  handler: (req: Request, context: HandlerContext) => Promise<NextResponse>,
  options: AuthOptions = {}
) {
  return async (req: Request, { params }: { params: any }) => {
    try {
      const user = await getSession()

      if (!user) {
        return NextResponse.json(
          { error: 'No autorizado', code: 'UNAUTHORIZED' },
          { status: 401 }
        )
      }

      if (options.requiredRole && !options.requiredRole.includes(user.role)) {
        return NextResponse.json(
          { error: 'Acceso denegado', code: 'FORBIDDEN' },
          { status: 403 }
        )
      }

      if (options.resource && options.action) {
        if (!hasPermission(user.role, options.resource, options.action)) {
          return NextResponse.json(
            { error: 'Acceso denegado', code: 'FORBIDDEN' },
            { status: 403 }
          )
        }
      }

      return await handler(req, { user, params })
    } catch (error: any) {
      console.error('API Auth Wrapper Error:', error)
      return NextResponse.json(
        { error: 'Error interno del servidor', code: 'INTERNAL_ERROR' },
        { status: 500 }
      )
    }
  }
}
