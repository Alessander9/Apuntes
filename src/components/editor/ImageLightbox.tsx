import { useEffect } from 'react'
import { X, ZoomIn } from 'lucide-react'

interface ImageLightboxProps {
  src: string | null
  alt?: string
  onClose: () => void
}

export function ImageLightbox({ src, alt, onClose }: ImageLightboxProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    if (src) {
      window.addEventListener('keydown', handleKeyDown)
      // Evitar scroll en el fondo mientras el modal está abierto
      document.body.style.overflow = 'hidden'
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [src, onClose])

  if (!src) return null

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md transition-opacity duration-200 animate-in fade-in"
      role="dialog"
      aria-modal="true"
    >
      {/* Botón Cerrar */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
        title="Cerrar (Esc)"
      >
        <X className="h-5 w-5" />
      </button>

      {/* Indicador de Vista Ampliada */}
      <div className="absolute top-4 left-4 z-10 flex items-center gap-2 rounded-full bg-black/40 px-3 py-1.5 text-xs text-white/80 backdrop-blur-sm">
        <ZoomIn className="h-3.5 w-3.5" />
        <span>Vista ampliada</span>
      </div>

      {/* Contenedor de la Imagen */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[90vh] max-w-[92vw] overflow-hidden rounded-xl shadow-2xl transition-transform duration-200"
      >
        <img
          src={src}
          alt={alt || 'Vista ampliada'}
          className="max-h-[88vh] max-w-[90vw] object-contain select-none"
        />
        {alt && (
          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/70 to-transparent p-3 text-center text-xs text-white/90">
            {alt}
          </div>
        )}
      </div>
    </div>
  )
}

