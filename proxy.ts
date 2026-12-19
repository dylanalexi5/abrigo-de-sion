import { type NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'

// Rutas completamente públicas (no requieren sesión)
const PUBLIC_PATHS = ['/login', '/api/auth/login', '/api/auth/logout']

// Protección de rutas por rol (primera línea de defensa)
const ROLE_PROTECTED_PATHS: Record<string, string[]> = {
  '/configuracion': ['SUPERADMIN'],
  '/reportes': ['SUPERADMIN', 'ADMIN'],
  '/compras': ['SUPERADMIN', 'ADMIN', 'BODEGA'],
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // 1. Agregar headers de seguridad a TODAS las respuestas
  const response = NextResponse.next({
    request: { headers: request.headers },
  })
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('X-XSS-Protection', '1; mode=block')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.headers.set(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob: https://*.supabase.co;"
  )

  // 2. Pasar rutas públicas sin verificación
  const isPublic = PUBLIC_PATHS.some(p => pathname.startsWith(p))
  const isStatic = pathname.startsWith('/_next') || 
                   pathname.includes('.') ||
                   pathname === '/favicon.ico'
  if (isPublic || isStatic) return response

  // 3. Verificar sesión de Supabase Auth
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options)
          })
        },
      },
    }
  )

  // getUser() valida el token con Supabase Auth (y lo refresca si hace falta);
  // getSession() solo leería la cookie sin verificarla.
  const { data: { user }, error } = await supabase.auth.getUser()

  // 4. Sin sesión → redirigir a /login
  if (!user || error) {
    const loginUrl = new URL('/login', request.url)
    if (!pathname.startsWith('/login')) {
      loginUrl.searchParams.set('error', 'session_expired')
    }
    return NextResponse.redirect(loginUrl)
  }

  // 5. Verificar rol para rutas protegidas
  // El rol sale de app_metadata, que el usuario no puede editar (ver lib/auth/session.ts)
  const userRole = user.app_metadata?.role as string
  for (const [path, allowedRoles] of Object.entries(ROLE_PROTECTED_PATHS)) {
    if (pathname.startsWith(path) && !allowedRoles.includes(userRole)) {
      const dashboardUrl = new URL('/dashboard', request.url)
      dashboardUrl.searchParams.set('error', 'access_denied')
      return NextResponse.redirect(dashboardUrl)
    }
  }

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
