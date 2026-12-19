-- ═══════════════════════════════════════════════
-- RLS POLICIES — El Abrigo de Sión
-- Ejecutar en Supabase SQL Editor
-- ═══════════════════════════════════════════════

-- HABILITAR RLS EN TODAS LAS TABLAS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE sale_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE cash_registers ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_settings ENABLE ROW LEVEL SECURITY;

-- FUNCIONES HELPER
-- El rol y el id interno (id de la tabla users de Prisma) se leen de
-- app_metadata, que solo el servidor puede escribir. user_metadata lo puede
-- cambiar el propio usuario, así que no sirve para permisos.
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

-- 1. USERS
CREATE POLICY "superadmin_full_access_users" ON users FOR ALL USING (get_user_role() = 'SUPERADMIN');
CREATE POLICY "users_read_own" ON users FOR SELECT USING (id::text = get_user_id());

-- 2. PRODUCTS
CREATE POLICY "anyone_auth_read_products" ON products FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "admin_all_products" ON products FOR ALL USING (get_user_role() IN ('SUPERADMIN', 'ADMIN'));

-- 3. PRODUCT_VARIANTS
CREATE POLICY "anyone_auth_read_variants" ON product_variants FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "admin_all_variants" ON product_variants FOR ALL USING (get_user_role() IN ('SUPERADMIN', 'ADMIN'));
CREATE POLICY "bodega_update_stock" ON product_variants FOR UPDATE USING (get_user_role() = 'BODEGA') WITH CHECK (get_user_role() = 'BODEGA');

-- 4. STOCK_MOVEMENTS
CREATE POLICY "admin_all_movements" ON stock_movements FOR ALL USING (get_user_role() IN ('SUPERADMIN', 'ADMIN'));
CREATE POLICY "authorized_read_movements" ON stock_movements FOR SELECT USING (get_user_role() IN ('SUPERADMIN', 'ADMIN', 'BODEGA'));
CREATE POLICY "authorized_insert_movements" ON stock_movements FOR INSERT WITH CHECK (get_user_role() IN ('SUPERADMIN', 'ADMIN', 'BODEGA', 'VENDEDOR'));

-- 5. SALES
CREATE POLICY "admin_all_sales" ON sales FOR ALL USING (get_user_role() IN ('SUPERADMIN', 'ADMIN'));
CREATE POLICY "vendedor_read_own_sales" ON sales FOR SELECT USING (seller_id::text = get_user_id());
CREATE POLICY "vendedor_insert_sales" ON sales FOR INSERT WITH CHECK (get_user_role() = 'VENDEDOR');

-- 6. SALE_ITEMS
CREATE POLICY "admin_all_sale_items" ON sale_items FOR ALL USING (get_user_role() IN ('SUPERADMIN', 'ADMIN'));
CREATE POLICY "vendedor_read_sale_items" ON sale_items FOR SELECT USING (get_user_role() IN ('SUPERADMIN', 'ADMIN', 'VENDEDOR'));
CREATE POLICY "vendedor_insert_sale_items" ON sale_items FOR INSERT WITH CHECK (get_user_role() = 'VENDEDOR');

-- 7. PURCHASES & PURCHASE_ITEMS
CREATE POLICY "admin_all_purchases" ON purchases FOR ALL USING (get_user_role() IN ('SUPERADMIN', 'ADMIN'));
CREATE POLICY "bodega_manage_purchases" ON purchases FOR ALL USING (get_user_role() = 'BODEGA');
CREATE POLICY "admin_all_purchase_items" ON purchase_items FOR ALL USING (get_user_role() IN ('SUPERADMIN', 'ADMIN'));
CREATE POLICY "bodega_manage_purchase_items" ON purchase_items FOR ALL USING (get_user_role() = 'BODEGA');

-- 8. CASH_REGISTERS
CREATE POLICY "admin_all_cash" ON cash_registers FOR ALL USING (get_user_role() IN ('SUPERADMIN', 'ADMIN'));
CREATE POLICY "vendedor_manage_own_cash" ON cash_registers FOR ALL USING (opened_by::text = get_user_id());

-- 9. CUSTOMERS
CREATE POLICY "authorized_manage_customers" ON customers FOR ALL USING (get_user_role() IN ('SUPERADMIN', 'ADMIN', 'VENDEDOR'));

-- 10. SUPPLIERS
CREATE POLICY "admin_all_suppliers" ON suppliers FOR ALL USING (get_user_role() IN ('SUPERADMIN', 'ADMIN'));
CREATE POLICY "bodega_read_suppliers" ON suppliers FOR SELECT USING (get_user_role() = 'BODEGA');

-- 11. AUDIT_LOGS
CREATE POLICY "superadmin_read_audit" ON audit_logs FOR SELECT USING (get_user_role() = 'SUPERADMIN');
-- Sin política de INSERT: la app escribe la auditoría desde el servidor con la
-- conexión de Prisma (dueña de las tablas, no le aplica RLS). Con la política
-- anterior, WITH CHECK (true), cualquier usuario autenticado podía escribir
-- registros falsos con la llave anon.

-- 12. SYSTEM_ALERTS
CREATE POLICY "authorized_read_alerts" ON system_alerts FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "admin_manage_alerts" ON system_alerts FOR ALL USING (get_user_role() IN ('SUPERADMIN', 'ADMIN'));

-- 13. STORE_SETTINGS
CREATE POLICY "superadmin_all_settings" ON store_settings FOR ALL USING (get_user_role() = 'SUPERADMIN');
CREATE POLICY "anyone_auth_read_settings" ON store_settings FOR SELECT USING (auth.role() = 'authenticated');
