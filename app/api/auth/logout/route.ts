import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { getSession } from '@/lib/auth/session'
import { logAudit } from '@/lib/auth/audit'

export async function POST(request: Request) {
  try {
    const session = await getSession()
    
    if (session) {
      await logAudit({
        userId: session.id,
        userName: session.name,
        action: 'LOGOUT',
        tableName: 'users',
        recordId: session.id,
        request
      })
    }

    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll: () => cookieStore.getAll(),
          setAll: (cookiesToSet) => {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          },
        },
      }
    )

    await supabase.auth.signOut()

    return NextResponse.json({
      data: null,
      message: 'Sesión cerrada correctamente'
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Error al cerrar sesión' },
      { status: 500 }
    )
  }
}
