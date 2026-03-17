import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma/client'
import { withAuth } from '@/lib/auth/guards'
import { PERMISSIONS } from '@/lib/auth/permissions'

export const GET = withAuth(async (req, { user }) => {
  try {
    // Buscar usuario en base de datos para tener datos actualizados y estado
    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        is_active: true,
        last_login: true,
        created_at: true,
      }
    })

    if (!dbUser || !dbUser.is_active) {
      return NextResponse.json(
        { error: 'Usuario no encontrado o inactivo' },
        { status: 404 }
      )
    }

    // Calcular permisos basados en el rol
    const permissions = Object.entries(PERMISSIONS).reduce((acc, [resource, actions]) => {
      const allowedActions = Object.entries(actions)
        .filter(([_, roles]) => roles.includes(dbUser.role as any))
        .map(([action]) => action)
      
      if (allowedActions.length > 0) {
        acc[resource] = allowedActions
      }
      return acc
    }, {} as Record<string, string[]>)

    return NextResponse.json({
      data: {
        user: dbUser,
        permissions
      }
    })
  } catch (error: any) {
    console.error('API Me Error:', error)
    return NextResponse.json(
      { error: 'Error al obtener perfil' },
      { status: 500 }
    )
  }
})
