import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma/client'
import { loginSchema } from '@/lib/validations/auth.schemas'
import bcrypt from 'bcryptjs'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { logAudit } from '@/lib/auth/audit'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const result = loginSchema.safeParse(body)

    if (!result.success) {
      return NextResponse.json(
        { error: 'Datos inválidos', details: result.error.format() },
        { status: 400 }
      )
    }

    const { email, password } = result.data

    // 1. Buscar usuario en base de datos interna (Prisma)
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        password_hash: true,
        is_active: true
      }
    })

    if (!user || !user.is_active) {
      return NextResponse.json(
        { error: 'Credenciales inválidas o cuenta desactivada' },
        { status: 401 }
      )
    }

    // 2. Verificar contraseña
    const passwordMatch = await bcrypt.compare(password, user.password_hash)
    if (!passwordMatch) {
      return NextResponse.json(
        { error: 'Credenciales inválidas' },
        { status: 401 }
      )
    }

    // 3. Sincronizar con Supabase Auth
    const cookieStore = await cookies()
    const supabaseAdmin = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!, // Necesitamos service role para administrar usuarios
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

    // Verificar si el usuario ya existe en Supabase Auth
    const { data: { users } } = await supabaseAdmin.auth.admin.listUsers()
    const existingAuthUser = users.find(u => u.email === email)

    let authUserId: string

    // Rol e id interno van en app_metadata: solo el servidor (service_role) lo
    // puede escribir, y Supabase lo incluye en el JWT, donde lo leen
    // getSession() y las políticas RLS. user_metadata lo puede editar el propio
    // usuario desde el navegador, así que no sirve para permisos.
    const authorization = { role: user.role, internal_user_id: user.id }

    if (!existingAuthUser) {
      // Crear usuario en auth de Supabase
      const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
        email: user.email,
        email_confirm: true,
        app_metadata: authorization,
        user_metadata: { name: user.name },
      })
      if (createError) throw createError
      authUserId = newUser.user.id
    } else {
      // Actualizar metadata del usuario existente
      await supabaseAdmin.auth.admin.updateUserById(existingAuthUser.id, {
        app_metadata: authorization,
        // Borra el rol y el id que versiones anteriores guardaban aquí.
        user_metadata: { name: user.name, role: null, user_role: null, internal_user_id: null },
      })
      authUserId = existingAuthUser.id
    }

    // Generar sesión para el cliente (con el cliente anon normal para las cookies del navegador)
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

    // Iniciamos sesión con el usuario de Supabase
    // NOTA: Supabase Auth.admin no crea sesión de navegador directamente.
    // Usaremos signInWithPassword con la misma contraseña.
    // Esto requiere que el usuario de auth.users tenga la contraseña de prisma.
    // Para simplificar, actualizaremos la contraseña en Supabase Auth si es necesario.
    
    await supabaseAdmin.auth.admin.updateUserById(authUserId, { password })

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    if (signInError) throw signInError

    // 4. Actualizar metadata de login y auditoría
    await prisma.user.update({
      where: { id: user.id },
      data: { last_login: new Date() }
    })

    await logAudit({
      userId: user.id,
      userName: user.name,
      action: 'LOGIN',
      tableName: 'users',
      recordId: user.id,
      request
    })

    return NextResponse.json({
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      },
      message: 'Login exitoso'
    })

  } catch (error) {
    // El detalle se queda en el log del servidor; al cliente solo llega un
    // mensaje genérico para no filtrar información interna.
    console.error('Login Error:', error)
    return NextResponse.json({ error: 'Error al iniciar sesión' }, { status: 500 })
  }
}
