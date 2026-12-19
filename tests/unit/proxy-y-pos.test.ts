/**
 * El proxy decide con el rol de app_metadata, y la página del POS exige
 * sesión y permiso de venta en el servidor, como las demás páginas.
 */
import { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const getUser = vi.fn()
const getSession = vi.fn()
const redirect = vi.fn((url: string) => {
  throw new Error(`REDIRECT:${url}`)
})

vi.mock('@supabase/ssr', () => ({
  createServerClient: () => ({ auth: { getUser } }),
}))
vi.mock('@/lib/auth/session', () => ({ getSession }))
vi.mock('next/navigation', () => ({ redirect }))

const { proxy } = await import('@/proxy')
const { default: PosPage } = await import('@/app/(dashboard)/pos/page')

describe('proxy', () => {
  beforeEach(() => getUser.mockReset())

  it('un VENDEDOR que se puso SUPERADMIN en user_metadata no entra a /configuracion', async () => {
    getUser.mockResolvedValue({
      data: {
        user: {
          app_metadata: { role: 'VENDEDOR', internal_user_id: 'p1' },
          user_metadata: { role: 'SUPERADMIN' },
        },
      },
      error: null,
    })

    const res = await proxy(new NextRequest('http://localhost/configuracion'))

    expect(res.headers.get('location')).toBe('http://localhost/dashboard?error=access_denied')
  })

  it('sin usuario verificado redirige a /login', async () => {
    getUser.mockResolvedValue({ data: { user: null }, error: { message: 'invalid JWT' } })

    const res = await proxy(new NextRequest('http://localhost/pos'))

    expect(res.headers.get('location')).toBe('http://localhost/login?error=session_expired')
  })
})

describe('página del POS', () => {
  beforeEach(() => {
    getSession.mockReset()
    redirect.mockClear()
  })

  it('sin sesión redirige a /login', async () => {
    getSession.mockResolvedValue(null)

    await expect(PosPage()).rejects.toThrow('REDIRECT:/login')
  })

  it('BODEGA no puede abrir el POS', async () => {
    getSession.mockResolvedValue({ id: 'u', name: 'B', email: 'b@x.co', role: 'BODEGA' })

    await expect(PosPage()).rejects.toThrow('REDIRECT:/unauthorized')
  })

  it('un VENDEDOR sí lo abre', async () => {
    getSession.mockResolvedValue({ id: 'u', name: 'V', email: 'v@x.co', role: 'VENDEDOR' })

    await expect(PosPage()).resolves.toBeTruthy()
  })
})
