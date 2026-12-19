-- ═══════════════════════════════════════════════
-- 003 — Rol desde app_metadata y auditoría solo desde el servidor
-- Para bases de datos que ya tenían aplicada la 001 anterior.
-- Se puede correr más de una vez. Ejecutar en Supabase SQL Editor.
-- ═══════════════════════════════════════════════

-- El rol y el id interno se leen de app_metadata (solo el servidor lo escribe),
-- no de user_metadata (lo puede cambiar el propio usuario).
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS TEXT AS $$
  SELECT COALESCE(
    current_setting('request.jwt.claims', true)::json->'app_metadata'->>'role',
    'ANONYMOUS'
  )
$$ LANGUAGE SQL SECURITY DEFINER STABLE SET search_path = public;

CREATE OR REPLACE FUNCTION get_user_id()
RETURNS TEXT AS $$
  SELECT COALESCE(
    current_setting('request.jwt.claims', true)::json->'app_metadata'->>'internal_user_id',
    ''
  )
$$ LANGUAGE SQL SECURITY DEFINER STABLE SET search_path = public;

-- Ningún usuario autenticado puede escribir en la auditoría con la llave anon.
DROP POLICY IF EXISTS "system_insert_audit" ON audit_logs;

-- Esta política no se creaba en la 001 anterior por un paréntesis de más.
DROP POLICY IF EXISTS "bodega_read_suppliers" ON suppliers;
CREATE POLICY "bodega_read_suppliers" ON suppliers FOR SELECT USING (get_user_role() = 'BODEGA');
