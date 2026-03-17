INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'product-images', 'product-images', true,
  5242880,
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
) ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'documents', 'documents', false,
  10485760,
  ARRAY['application/pdf']
) ON CONFLICT (id) DO NOTHING;

CREATE POLICY "imagenes_publicas" ON storage.objects
  FOR SELECT USING (bucket_id = 'product-images');

CREATE POLICY "admin_subir_imagenes" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'product-images'
    AND get_user_role() IN ('SUPERADMIN', 'ADMIN')
  );

CREATE POLICY "admin_eliminar_imagenes" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'product-images'
    AND get_user_role() IN ('SUPERADMIN', 'ADMIN')
  );

CREATE POLICY "admin_gestionar_documentos" ON storage.objects
  FOR ALL USING (
    bucket_id = 'documents'
    AND get_user_role() IN ('SUPERADMIN', 'ADMIN')
  );
