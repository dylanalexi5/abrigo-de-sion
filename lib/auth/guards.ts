import { NextResponse } from 'next/server'
import { getSession } from './session'
import { hasPermission } from './permissions'
import { UserRole } from '@/types/auth'

// Parámetros dinámicos de la ruta ([id], [variantId]...). En Next 16 llegan
// como Promise y hay que hacer `await params` dentro del handler.
type RouteParams = Record<string, string>

type HandlerContext<P extends RouteParams> = {
  user: { id: string; name: string; email: string; role: UserRole }
  params: Promise<P>
}

type AuthOptions = {
  requiredRole?: UserRole[]
  resource?: string
  action?: string
}

export function withAuth<P extends RouteParams = RouteParams>(
  handler: (req: Request, context: HandlerContext<P>) => Promise<NextResponse>,
  options: AuthOptions = {}
) {
  return async (req: Request, { params }: { params: Promise<P> }) => {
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
    } catch (error) {
      console.error('API Auth Wrapper Error:', error)
      return NextResponse.json(
        { error: 'Error interno del servidor', code: 'INTERNAL_ERROR' },
        { status: 500 }
      )
    }
  }
}
