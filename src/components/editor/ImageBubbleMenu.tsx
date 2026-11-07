import type { Editor } from '@tiptap/react'
import { Trash2, AlignLeft, AlignCenter, AlignRight } from 'lucide-react'

interface ImageBubbleMenuProps {
  editor: Editor
}

export function ImageBubbleMenu({ editor }: ImageBubbleMenuProps) {
  if (!editor.isActive('image')) {
    return null
  }

  const setSize = (width: string) => {
    editor.chain().focus().updateAttributes('image', { width }).run()
  }

  const setAlignment = (alignment: string) => {
    editor.chain().focus().updateAttributes('image', { alignment }).run()
  }

  const deleteImage = () => {
    editor.chain().focus().deleteSelection().run()
  }

  const currentAttrs = editor.getAttributes('image')
  const currentWidth = currentAttrs.width || '100%'

  return (
    <div className="sticky top-10 z-20 mx-auto my-2 flex w-fit items-center gap-1.5 rounded-xl border border-gray-200/90 bg-white/95 px-3 py-1.5 shadow-lg backdrop-blur-md text-xs transition-all">
      <span className="text-[11px] font-semibold text-gray-400 uppercase mr-1">
        Imagen
      </span>

      {/* Botones de Tamaño */}
      <button
        type="button"
        onClick={() => setSize('35%')}
        className={`rounded-lg px-2 py-0.5 font-medium transition-colors ${currentWidth === '35%'
            ? 'bg-blue-50 text-blue-600 font-semibold'
            : 'text-gray-600 hover:bg-gray-100'
          }`}
      >
        35%
      </button>

      <button
        type="button"
        onClick={() => setSize('60%')}
        className={`rounded-lg px-2 py-0.5 font-medium transition-colors ${currentWidth === '60%'
            ? 'bg-blue-50 text-blue-600 font-semibold'
            : 'text-gray-600 hover:bg-gray-100'
          }`}
      >
        60%
      </button>

      <button
        type="button"
        onClick={() => setSize('100%')}
        className={`rounded-lg px-2 py-0.5 font-medium transition-colors ${currentWidth === '100%'
            ? 'bg-blue-50 text-blue-600 font-semibold'
            : 'text-gray-600 hover:bg-gray-100'
          }`}
      >
        100%
      </button>

      <div className="h-4 w-[1px] bg-gray-200 mx-1" />

      {/* Alineación */}
      <button
        type="button"
        onClick={() => setAlignment('left')}
        className="rounded-lg p-1 text-gray-600 hover:bg-gray-100 transition-colors"
        title="Alinear a la izquierda"
      >
        <AlignLeft className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        onClick={() => setAlignment('center')}
        className="rounded-lg p-1 text-gray-600 hover:bg-gray-100 transition-colors"
        title="Centrar"
      >
        <AlignCenter className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        onClick={() => setAlignment('right')}
        className="rounded-lg p-1 text-gray-600 hover:bg-gray-100 transition-colors"
        title="Alinear a la derecha"
      >
        <AlignRight className="h-3.5 w-3.5" />
      </button>

      <div className="h-4 w-[1px] bg-gray-200 mx-1" />

      {/* Eliminar imagen */}
      <button
        type="button"
        onClick={deleteImage}
        className="rounded-lg p-1 text-red-500 hover:bg-red-50 transition-colors"
        title="Eliminar imagen"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}
