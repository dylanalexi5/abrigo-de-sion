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

    return {
      id: session.user.id,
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
