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

    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return null

    // IMPORTANTE: session.user.id es el UUID de Supabase Auth, NO el id de
    // nuestra tabla `users` (Prisma). Son dos UUIDs distintos generados por
    // sistemas distintos. Todas las FK del dominio (Sale.seller_id,
    // CashRegister.opened_by, StockMovement.created_by, etc.) apuntan al id
    // de Prisma, así que hay que usar SIEMPRE internal_user_id, que el login
    // (app/api/auth/login/route.ts) ya guarda en el metadata en cada inicio
    // de sesión. Si por alguna razón no está presente (sesión de antes de
    // este fix, o metadata corrupto), tratamos la sesión como inválida en
    // vez de devolver un id que rompería cualquier escritura con FK
    // violation más adelante — más seguro forzar un nuevo login.
    const internalUserId = session.user.user_metadata?.internal_user_id
    if (!internalUserId) {
      return null
    }

    return {
      id: internalUserId,
      email: session.user.email!,
      name: session.user.user_metadata.name,
      role: session.user.user_metadata.role,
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
