/**
 * El rol y el id interno del usuario deben salir de app_metadata, que solo
 * el servidor (service_role) puede escribir. user_metadata lo puede cambiar
 * el propio usuario con supabase.auth.updateUser() desde el navegador, así
 * que leer el rol de ahí deja que un VENDEDOR se haga SUPERADMIN.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

const getUser = vi.fn()
const getSessionSupabase = vi.fn()

vi.mock('next/headers', () => ({
  cookies: async () => ({ getAll: () => [] }),
}))
vi.mock('@supabase/ssr', () => ({
  createServerClient: () => ({
    auth: { getUser, getSession: getSessionSupabase },
  }),
}))

const { getSession } = await import('@/lib/auth/session')

function usuarioDeSupabase(app: Record<string, unknown>, user: Record<string, unknown>) {
  return {
    data: {
      user: { id: 'auth-uuid', email: 'vendedor@abrigodesion.co', app_metadata: app, user_metadata: user },
    },
    error: null,
  }
}

describe('getSession', () => {
  beforeEach(() => {
    getUser.mockReset()
    getSessionSupabase.mockReset()
  })

  it('toma el rol y el id interno de app_metadata', async () => {
    getUser.mockResolvedValue(
      usuarioDeSupabase({ role: 'VENDEDOR', internal_user_id: 'prisma-1' }, { name: 'Vendedor' }),
    )

    expect(await getSession()).toEqual({
      id: 'prisma-1',
      email: 'vendedor@abrigodesion.co',
      name: 'Vendedor',
      role: 'VENDEDOR',
    })
  })

  it('ignora un rol que el usuario se puso en user_metadata', async () => {
    getUser.mockResolvedValue(
      usuarioDeSupabase(
        { role: 'VENDEDOR', internal_user_id: 'prisma-1' },
        { name: 'Vendedor', role: 'SUPERADMIN', internal_user_id: 'prisma-admin' },
      ),
    )

    const sesion = await getSession()

    expect(sesion?.role).toBe('VENDEDOR')
    expect(sesion?.id).toBe('prisma-1')
  })

  it('sin rol en app_metadata no hay sesión', async () => {
    getUser.mockResolvedValue(
      usuarioDeSupabase({}, { role: 'SUPERADMIN', internal_user_id: 'prisma-admin' }),
    )

    expect(await getSession()).toBeNull()
  })

  it('verifica el usuario con Supabase (getUser), no solo lee la cookie', async () => {
    getUser.mockResolvedValue({ data: { user: null }, error: { message: 'invalid JWT' } })
    getSessionSupabase.mockResolvedValue({
      data: {
        session: {
          user: { email: 'x@x.co', app_metadata: { role: 'SUPERADMIN', internal_user_id: 'p' }, user_metadata: {} },
        },
      },
    })

    expect(await getSession()).toBeNull()
  })
})
