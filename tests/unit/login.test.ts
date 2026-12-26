/**
 * El login escribe el rol y el id interno en app_metadata (solo el servidor
 * puede cambiarlo) y no en user_metadata (lo puede cambiar el usuario).
 */
import bcrypt from 'bcryptjs'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const admin = {
  listUsers: vi.fn(),
  createUser: vi.fn(),
  updateUserById: vi.fn(),
}
const signInWithPassword = vi.fn()
const findUnique = vi.fn()

vi.mock('next/headers', () => ({
  cookies: async () => ({ getAll: () => [], set: () => {} }),
}))
vi.mock('@supabase/ssr', () => ({
  createServerClient: () => ({ auth: { admin, signInWithPassword } }),
}))
vi.mock('@/lib/auth/audit', () => ({ logAudit: vi.fn() }))
vi.mock('@/lib/prisma/client', () => ({
  prisma: { user: { findUnique, update: vi.fn() } },
}))

const { POST } = await import('@/app/api/auth/login/route')

const USUARIO = {
  id: 'prisma-7',
  email: 'vendedor@abrigodesion.co',
  name: 'Vendedor',
  role: 'VENDEDOR',
  password_hash: bcrypt.hashSync('Vend2026!', 4),
  is_active: true,
}

function login() {
  return POST(
    new Request('http://localhost/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: USUARIO.email, password: 'Vend2026!' }),
    }),
  )
}

describe('POST /api/auth/login', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    findUnique.mockResolvedValue(USUARIO)
    admin.updateUserById.mockResolvedValue({ data: {}, error: null })
    signInWithPassword.mockResolvedValue({ data: {}, error: null })
  })

  it('a un usuario nuevo de Auth le pone rol e id en app_metadata', async () => {
    admin.listUsers.mockResolvedValue({ data: { users: [] } })
    admin.createUser.mockResolvedValue({ data: { user: { id: 'auth-1' } }, error: null })

    const res = await login()

    expect(res.status).toBe(200)
    const creado = admin.createUser.mock.calls[0][0]
    expect(creado.app_metadata).toEqual({ role: 'VENDEDOR', internal_user_id: 'prisma-7' })
    expect(creado.user_metadata).toEqual({ name: 'Vendedor' })
  })

  it('a un usuario existente le actualiza app_metadata y le quita el rol de user_metadata', async () => {
    admin.listUsers.mockResolvedValue({
      data: { users: [{ id: 'auth-1', email: USUARIO.email }] },
    })

    const res = await login()

    expect(res.status).toBe(200)
    const [id, cambios] = admin.updateUserById.mock.calls[0]
    expect(id).toBe('auth-1')
    expect(cambios.app_metadata).toEqual({ role: 'VENDEDOR', internal_user_id: 'prisma-7' })
    expect(cambios.user_metadata).toEqual({
      name: 'Vendedor',
      role: null,
      user_role: null,
      internal_user_id: null,
    })
  })

  it('si algo falla, responde 500 sin el detalle interno del error', async () => {
    findUnique.mockRejectedValue(new Error('connect ECONNREFUSED 10.0.0.5:5432'))
    vi.spyOn(console, 'error').mockImplementation(() => {})

    const res = await login()
    const body = await res.json()

    expect(res.status).toBe(500)
    expect(body).toEqual({ error: 'Error al iniciar sesión' })
  })
})
