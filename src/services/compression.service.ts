import imageCompression from 'browser-image-compression'

export const compressionService = {
  /**
   * Comprime una imagen antes de enviarla a la nube.
   * - Reduce el peso drásticamente (típicamente de 3-8MB a < 300-800KB).
   * - Limita dimensiones a máx 1600px (ideal para lectura y notas nítidas).
   * - Ejecuta en Web Worker para evitar tirones en el editor.
   */
  async compressImage(file: File): Promise<File> {
    // Si ya es un SVG, GIF animado o es muy pequeña (< 100KB), no necesita compresión
    if (file.type === 'image/svg+xml' || file.type === 'image/gif' || file.size < 100 * 1024) {
      return file
    }

    const options = {
      maxSizeMB: 0.8, // Máximo ~800KB
      maxWidthOrHeight: 1600, // Dimensión máxima
      useWebWorker: true,
      initialQuality: 0.82,
    }

    try {
      const originalSizeMB = (file.size / (1024 * 1024)).toFixed(2)
      const compressedBlob = await imageCompression(file, options)
      
      // Reconstruir File con el nombre original
      const compressedFile = new File([compressedBlob], file.name, {
        type: compressedBlob.type,
        lastModified: Date.now(),
      })

      const compressedSizeMB = (compressedFile.size / (1024 * 1024)).toFixed(2)
      console.log(`[Compresión] ${file.name}: ${originalSizeMB} MB ➔ ${compressedSizeMB} MB`)

      return compressedFile
    } catch (error) {
      console.warn('[Compresión] No se pudo comprimir la imagen, subiendo original:', error)
      return file
    }
  },
}

