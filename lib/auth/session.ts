import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { type SessionUser } from '@/types/auth'

export async function getSession(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll: () => cookieStore.getAll(),
          setAll: () => {}, // Solo lectura en getSession
        },
      }
    )

    // getUser() valida el token contra Supabase Auth. getSession() solo lee la
    // cookie, que en el servidor no está verificada.
    const { data: { user }, error } = await supabase.auth.getUser()
    if (error || !user) return null

    // Rol e id interno vienen de app_metadata, que solo el servidor puede
    // escribir (service_role, en el login). user_metadata lo puede cambiar el
    // propio usuario con supabase.auth.updateUser() desde el navegador, así que
    // nunca se usa para decidir permisos.
    //
    // El id interno es el de nuestra tabla `users` (Prisma), no el UUID de
    // Supabase Auth: todas las FK del dominio (Sale.seller_id,
    // CashRegister.opened_by, StockMovement.created_by...) apuntan a él.
    const internalUserId = user.app_metadata?.internal_user_id
    const role = user.app_metadata?.role
    if (!internalUserId || !role) {
      return null
    }

    return {
      id: internalUserId,
      email: user.email!,
      name: user.user_metadata?.name ?? user.email!,
      role,
    }
  } catch (error) {
    return null
  }
}

export async function requireSession(): Promise<SessionUser> {
  const session = await getSession()
  if (!session) {
    throw new Error('UNAUTHORIZED')
  }
  return session
}
