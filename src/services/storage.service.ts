import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { compressionService } from './compression.service'
import { cloudinaryService } from './cloudinary.service'

const BUCKET_NAME = 'note-images'
const MAX_IMAGE_SIZE = 20 * 1024 * 1024 // 20MB antes de compresión
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'image/avif']

export const storageService = {
  /**
   * Sube una imagen a Supabase Storage con compresión previa en el cliente.
   * Retorna una URL persistente y segura.
   */
  async uploadNoteImage(noteId: string, file: File): Promise<string> {
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      throw new Error('Tipo de archivo no permitido. Solo se aceptan imágenes (JPEG, PNG, WebP, GIF, SVG, AVIF).')
    }

    if (file.size > MAX_IMAGE_SIZE) {
      throw new Error('La imagen excede el límite máximo de 20 MB.')
    }

    // 1. Compresión previa en Web Worker
    const compressedFile = await compressionService.compressImage(file)

    // 2. Si Supabase está configurado, subir directamente a Supabase Storage
    if (isSupabaseConfigured) {
      try {
        const { data: userData } = await supabase.auth.getUser()
        const userId = userData?.user?.id || 'public-user'

        const fileExt = compressedFile.name.split('.').pop() || 'webp'
        const cleanFileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`
        const filePath = `${userId}/${noteId}/${cleanFileName}`

        const { error: uploadError } = await supabase.storage
          .from(BUCKET_NAME)
          .upload(filePath, compressedFile, {
            cacheControl: '31536000', // 1 año de caché
            upsert: false,
          })

        if (!uploadError) {
          // Intentar URL firmada de larga duración (10 años)
          const { data: signedData } = await supabase.storage
            .from(BUCKET_NAME)
            .createSignedUrl(filePath, 60 * 60 * 24 * 365 * 10)

          if (signedData?.signedUrl) {
            return signedData.signedUrl
          }

          // Fallback a URL pública permanente
          const { data: publicData } = supabase.storage
            .from(BUCKET_NAME)
            .getPublicUrl(filePath)

          if (publicData?.publicUrl) {
            return publicData.publicUrl
          }
        } else {
          console.warn('[Storage] Error subiendo a Supabase Storage, evaluando fallback:', uploadError.message)
        }
      } catch (err) {
        console.warn('[Storage] Excepción en Supabase Storage:', err)
      }
    }

    // 3. Fallback a Cloudinary si está activo
    if (cloudinaryService.isConfigured()) {
      try {
        const cloudinaryUrl = await cloudinaryService.uploadImage(
          compressedFile,
          `apuntes/${noteId}`
        )
        return cloudinaryUrl
      } catch (err: any) {
        console.warn('[Storage] Fallback a Cloudinary falló:', err.message)
      }
    }

    // 4. Fallback final local en modo demo (Data URL persistente en localStorage)
    return new Promise((resolve) => {
      const reader = new FileReader()
      reader.onloadend = () => {
        resolve(reader.result as string)
      }
      reader.readAsDataURL(compressedFile)
    })
  },

  /**
   * Elimina todas las imágenes de una nota cuando se borra definitivamente.
   */
  async deleteNoteImages(noteId: string): Promise<void> {
    if (!isSupabaseConfigured) return

    const { data: userData } = await supabase.auth.getUser()
    if (!userData?.user) return

    const prefix = `${userData.user.id}/${noteId}`
    const { data: files, error: listError } = await supabase.storage
      .from(BUCKET_NAME)
      .list(prefix)

    if (listError || !files || files.length === 0) return

    const filesToRemove = files.map((f) => `${prefix}/${f.name}`)
    await supabase.storage.from(BUCKET_NAME).remove(filesToRemove)
  },

  /**
   * Extrae todas las URLs de imágenes presentes en el contenido JSON de Tiptap
   */
  extractImageUrls(content: any): string[] {
    const urls: string[] = []
    function traverse(node: any) {
      if (!node) return
      if (node.type === 'image' && node.attrs?.src) {
        urls.push(node.attrs.src)
      }
      if (node.content && Array.isArray(node.content)) {
        for (const child of node.content) {
          traverse(child)
        }
      }
    }
    traverse(content)
    return urls
  },
}
