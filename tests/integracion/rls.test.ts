/**
 * Corre las migraciones RLS contra un PostgreSQL real y prueba las políticas
 * con el rol `authenticated` y los claims que Supabase pone en el JWT.
 *
 * Necesita TEST_DATABASE_URL apuntando a una base de datos desechable con el
 * esquema de Prisma aplicado (`npx prisma db push`). Sin esa variable, se salta.
 * Todo corre dentro de una transacción que se deshace al final.
 */
import { readFileSync } from 'node:fs'
import { Client } from 'pg'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

const URL = process.env.TEST_DATABASE_URL
const sql = (ruta: string) => readFileSync(ruta, 'utf8')

const VENDEDOR = '00000000-0000-4000-8000-000000000001'
const OTRO_VENDEDOR = '00000000-0000-4000-8000-000000000002'

describe.skipIf(!URL)('políticas RLS de supabase/migrations', () => {
  let db: Client

  beforeEach(async () => {
    db = new Client({ connectionString: URL })
    await db.connect()
    await db.query('BEGIN')
    await db.query(sql('tests/integracion/sql/supabase_minimo.sql'))
  })

  afterEach(async () => {
    await db.query('ROLLBACK')
    await db.end()
  })

  async function aplicarMigraciones() {
    await db.query(sql('supabase/migrations/001_rls_policies.sql'))
    await db.query(sql('supabase/migrations/003_rol_desde_app_metadata.sql'))
  }

  async function datosDePrueba() {
    for (const [id, email] of [[VENDEDOR, 'v1@x.co'], [OTRO_VENDEDOR, 'v2@x.co']]) {
      await db.query(
        `INSERT INTO users (id, email, name, password_hash, role, updated_at)
         VALUES ($1, $2, 'V', 'x', 'VENDEDOR', now())`,
        [id, email],
      )
    }
    for (const [n, seller] of [[1, VENDEDOR], [2, OTRO_VENDEDOR]] as const) {
      await db.query(
        `INSERT INTO sales (id, invoice_number, seller_id, subtotal, total_amount, total_cost,
                            gross_profit, payment_method, updated_at)
         VALUES (gen_random_uuid(), $1, $2, 100, 100, 50, 50, 'EFECTIVO', now())`,
        [`FAC-TEST-${n}`, seller],
      )
    }
    await db.query(
      `INSERT INTO audit_logs (id, user_id, user_name, action, table_name, record_id)
       VALUES (gen_random_uuid(), $1, 'V', 'LOGIN', 'users', $1)`,
      [VENDEDOR],
    )
  }

  async function comoUsuario(claims: object) {
    await db.query(`SELECT set_config('request.jwt.claims', $1, true)`, [JSON.stringify(claims)])
    await db.query('SET LOCAL ROLE authenticated')
  }

  const vendedor = { role: 'authenticated', app_metadata: { role: 'VENDEDOR', internal_user_id: VENDEDOR } }

  it('la migración 001 corre completa, sin errores de sintaxis', async () => {
    await expect(db.query(sql('supabase/migrations/001_rls_policies.sql'))).resolves.toBeDefined()
  })

  it('un usuario autenticado no puede escribir registros de auditoría', async () => {
    await aplicarMigraciones()
    await datosDePrueba()
    await comoUsuario(vendedor)

    await expect(
      db.query(
        `INSERT INTO audit_logs (id, user_id, user_name, action, table_name, record_id)
         VALUES (gen_random_uuid(), $1, 'falso', 'DELETE', 'sales', 'x')`,
        [VENDEDOR],
      ),
    ).rejects.toThrow(/row-level security/)
  })

  it('un VENDEDOR solo ve sus propias ventas (por el id interno de app_metadata)', async () => {
    await aplicarMigraciones()
    await datosDePrueba()
    await comoUsuario(vendedor)

    const { rows } = await db.query('SELECT invoice_number FROM sales ORDER BY invoice_number')

    expect(rows).toEqual([{ invoice_number: 'FAC-TEST-1' }])
  })

  it('un rol puesto en user_metadata no da acceso a la auditoría', async () => {
    await aplicarMigraciones()
    await datosDePrueba()
    await comoUsuario({ ...vendedor, user_metadata: { role: 'SUPERADMIN', user_role: 'SUPERADMIN' } })

    const { rows } = await db.query('SELECT count(*)::int AS n FROM audit_logs')

    expect(rows[0].n).toBe(0)
  })

  it('un SUPERADMIN (en app_metadata) sí ve la auditoría', async () => {
    await aplicarMigraciones()
    await datosDePrueba()
    await comoUsuario({ role: 'authenticated', app_metadata: { role: 'SUPERADMIN', internal_user_id: VENDEDOR } })

    const { rows } = await db.query('SELECT count(*)::int AS n FROM audit_logs')

    expect(rows[0].n).toBe(1)
  })

  it('la migración 003 se puede correr dos veces', async () => {
    await aplicarMigraciones()

    await expect(db.query(sql('supabase/migrations/003_rol_desde_app_metadata.sql'))).resolves.toBeDefined()
  })
})
