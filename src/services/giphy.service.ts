export interface GiphyItem {
  id: string
  title: string
  previewUrl: string
  originalUrl: string
  width: number
  height: number
  aspectRatio: number
}

function mapGiphyData(item: any): GiphyItem {
  const images = item.images || {}
  const preview =
    images.fixed_width?.url ||
    images.fixed_height?.url ||
    images.downsized_medium?.url ||
    images.original?.url

  const original =
    images.downsized_medium?.url ||
    images.original?.url ||
    images.fixed_width?.url

  const w = Number(images.fixed_width?.width || images.original?.width || 200)
  const h = Number(images.fixed_width?.height || images.original?.height || 200)

  return {
    id: item.id,
    title: item.title || 'GIF animado',
    previewUrl: preview,
    originalUrl: original,
    width: w,
    height: h,
    aspectRatio: w > 0 && h > 0 ? w / h : 1,
  }
}

export const giphyService = {
  /**
   * Obtiene los GIFs o Stickers en tendencia usando el proxy protegido.
   */
  async getTrending(limit = 24, offset = 0, type: 'gifs' | 'stickers' = 'gifs'): Promise<GiphyItem[]> {
    const url = `/api/giphy/${type}/trending?limit=${limit}&offset=${offset}&rating=g`
    const res = await fetch(url)
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || `Error ${res.status} al consultar tendencias de Giphy`)
    }
    const json = await res.json()
    return (json.data || []).map(mapGiphyData)
  },

  /**
   * Busca GIFs o Stickers por término clave usando el proxy protegido.
   */
  async search(query: string, limit = 24, offset = 0, type: 'gifs' | 'stickers' = 'gifs'): Promise<GiphyItem[]> {
    const cleanQuery = encodeURIComponent(query.trim())
    const url = `/api/giphy/${type}/search?q=${cleanQuery}&limit=${limit}&offset=${offset}&rating=g`
    const res = await fetch(url)
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || `Error ${res.status} al buscar en Giphy`)
    }
    const json = await res.json()
    return (json.data || []).map(mapGiphyData)
  },
}
