interface CloudinaryUploadResponse {
  secure_url: string
  public_id: string
  format: string
  width: number
  height: number
  bytes: number
  error?: {
    message: string
  }
}

export const cloudinaryService = {
  getCloudName(): string {
    return import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || ''
  },

  getUploadPreset(): string {
    return import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || ''
  },

  getApiKey(): string {
    return import.meta.env.VITE_CLOUDINARY_API_KEY || ''
  },

  isConfigured(): boolean {
    const cloudName = this.getCloudName()
    const preset = this.getUploadPreset()
    return Boolean(
      cloudName &&
      preset &&
      cloudName !== 'your_cloud_name' &&
      preset !== 'your_upload_preset'
    )
  },

  /**
   * Sube una imagen a Cloudinary mediante Direct Unsigned Upload
   * asegurando que no se exponga ningún API Secret en el cliente.
   */
  async uploadImage(file: File, folder = 'apuntes_notes'): Promise<string> {
    const cloudName = this.getCloudName()
    const uploadPreset = this.getUploadPreset()
    const apiKey = this.getApiKey()

    if (!cloudName || !uploadPreset) {
      throw new Error(
        'Cloudinary no está configurado. Por favor define VITE_CLOUDINARY_CLOUD_NAME y VITE_CLOUDINARY_UPLOAD_PRESET en tu .env'
      )
    }

    const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`

    const formData = new FormData()
    formData.append('file', file)
    formData.append('upload_preset', uploadPreset)
    formData.append('folder', folder)
    if (apiKey) {
      formData.append('api_key', apiKey)
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      body: formData,
    })

    const data: CloudinaryUploadResponse = await response.json()

    if (!response.ok || data.error) {
      const errorMsg = data.error?.message || response.statusText || 'Error al subir a Cloudinary'
      throw new Error(`Cloudinary Error: ${errorMsg}`)
    }

    return data.secure_url
  },
}

