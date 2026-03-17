import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabase = createClient(supabaseUrl, supabaseAnonKey)

const BUCKET = 'product-images'
const MAX_SIZE_MB = 5
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']

export async function uploadProductImage(file: File, productSlug: string): 
  Promise<{ url: string, path: string }> {
  
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('Tipo de archivo no permitido. Use JPG, PNG o WEBP.')
  }
  
  if (file.size > MAX_SIZE_MB * 1024 * 1024) {
    throw new Error(`El archivo es demasiado grande. Máximo ${MAX_SIZE_MB}MB.`)
  }

  const fileExt = file.name.split('.').pop()
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${fileExt}`
  const path = `products/${productSlug}/${fileName}`

  const { data, error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file)

  if (error) {
    console.error('Error uploading image:', error)
    throw new Error('No se pudo subir la imagen a Supabase Storage.')
  }

  const { data: { publicUrl } } = supabase.storage
    .from(BUCKET)
    .getPublicUrl(data.path)

  return { url: publicUrl, path: data.path }
}

export async function deleteProductImage(path: string): Promise<void> {
  const { error } = await supabase.storage
    .from(BUCKET)
    .remove([path])

  if (error) {
    console.error('Error deleting image:', error)
    throw new Error('No se pudo eliminar la imagen del storage.')
  }
}

export function getImagePublicUrl(path: string): string {
  if (path.startsWith('http')) return path
  
  const { data: { publicUrl } } = supabase.storage
    .from(BUCKET)
    .getPublicUrl(path)

  return publicUrl
}

export function reorderImages(urls: string[]): string[] {
  return urls // El orden se mantiene por la posición en el array
}
