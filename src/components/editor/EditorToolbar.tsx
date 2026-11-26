import { useRef } from 'react'
import type { Editor } from '@tiptap/react'
import {
  Bold,
  Italic,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  CheckSquare,
  Minus,
  Image as ImageIcon,
  Columns,
  Sparkles,
  Calculator,
  Lightbulb,
  ChevronDown,
} from 'lucide-react'

interface EditorToolbarProps {
  editor: Editor | null
  onImagesUpload: (files: File[], inRow?: boolean) => Promise<void>
  onOpenGiphyModal?: () => void
  onToggleCalculator?: () => void
  isUploadingImage?: boolean
  uploadStatusText?: string
}

export function EditorToolbar({
  editor,
  onImagesUpload,
  onOpenGiphyModal,
  onToggleCalculator,
  isUploadingImage,
  uploadStatusText,
}: EditorToolbarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const rowFileInputRef = useRef<HTMLInputElement>(null)

  if (!editor) return null

  const handleFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
    inRow = false
  ) => {
    const files = Array.from(e.target.files || [])
    if (files.length > 0) {
      await onImagesUpload(files, inRow)
      e.target.value = ''
    }
  }

  return (
    <div className="flex items-center gap-1 overflow-x-auto sm:flex-wrap border-b border-gray-100 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 px-3 sm:px-4 py-1.5 backdrop-blur-sm sticky top-0 z-10 transition-colors">
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleBold().run()}
        className={`rounded p-1.5 text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors ${
          editor.isActive('bold') ? 'bg-gray-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400 font-bold' : ''
        }`}
        title="Negrita"
      >
        <Bold className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={() => editor.chain().focus().toggleItalic().run()}
        className={`rounded p-1.5 text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors ${
          editor.isActive('italic') ? 'bg-gray-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400' : ''
        }`}
        title="Cursiva"
      >
        <Italic className="h-4 w-4" />
      </button>

      <div className="h-4 w-[1px] bg-gray-200 dark:bg-slate-700 mx-1" />

      <button
        type="button"
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        className={`rounded p-1.5 text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors ${
          editor.isActive('heading', { level: 1 }) ? 'bg-gray-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400' : ''
        }`}
        title="Título grande"
      >
        <Heading1 className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        className={`rounded p-1.5 text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors ${
          editor.isActive('heading', { level: 2 }) ? 'bg-gray-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400' : ''
        }`}
        title="Título mediano"
      >
        <Heading2 className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        className={`rounded p-1.5 text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors ${
          editor.isActive('heading', { level: 3 }) ? 'bg-gray-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400' : ''
        }`}
        title="Subtítulo"
      >
        <Heading3 className="h-4 w-4" />
      </button>

      <div className="h-4 w-[1px] bg-gray-200 dark:bg-slate-700 mx-1" />

      <button
        type="button"
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        className={`rounded p-1.5 text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors ${
          editor.isActive('bulletList') ? 'bg-gray-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400' : ''
        }`}
        title="Lista con viñetas"
      >
        <List className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        className={`rounded p-1.5 text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors ${
          editor.isActive('orderedList') ? 'bg-gray-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400' : ''
        }`}
        title="Lista numerada"
      >
        <ListOrdered className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={() => editor.chain().focus().toggleTaskItem().run()}
        className={`rounded p-1.5 text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors ${
          editor.isActive('taskItem') ? 'bg-gray-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400' : ''
        }`}
        title="Lista de tareas interactiva (Checklist)"
      >
        <CheckSquare className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={() => editor.chain().focus().setHorizontalRule().run()}
        className="rounded p-1.5 text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
        title="Separador"
      >
        <Minus className="h-4 w-4" />
      </button>

      {/* Botón para caja destacada / Callout */}
      <button
        type="button"
        onClick={() => (editor.chain().focus() as any).toggleCallout({ type: 'info', icon: '💡' }).run()}
        className={`rounded p-1.5 text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors ${
          editor.isActive('callout') ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400' : ''
        }`}
        title="Caja destacada / Callout (Aviso)"
      >
        <Lightbulb className="h-4 w-4" />
      </button>

      {/* Botón para bloque desplegable / Toggle */}
      <button
        type="button"
        onClick={() => (editor.chain().focus() as any).insertToggleBlock({ title: 'Haz clic para desplegar...' }).run()}
        className={`rounded p-1.5 text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors ${
          editor.isActive('toggleBlock') ? 'bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400' : ''
        }`}
        title="Lista desplegable / Toggle (Detalles colapsables)"
      >
        <ChevronDown className="h-4 w-4" />
      </button>

      <div className="h-4 w-[1px] bg-gray-200 dark:bg-slate-700 mx-1" />

      {/* Input para insertar imágenes (1 o varias) */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => handleFileChange(e, false)}
        accept="image/*"
        multiple
        className="hidden"
      />
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={isUploadingImage}
        className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
        title="Insertar imagen o varias imágenes"
      >
        <ImageIcon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
        <span>Imagen</span>
      </button>

      {/* Input para insertar directamente imágenes en fila */}
      <input
        type="file"
        ref={rowFileInputRef}
        onChange={(e) => handleFileChange(e, true)}
        accept="image/*"
        multiple
        className="hidden"
      />
      <button
        type="button"
        onClick={() => rowFileInputRef.current?.click()}
        disabled={isUploadingImage}
        className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
        title="Insertar dos o más imágenes en fila"
      >
        <Columns className="h-3.5 w-3.5 text-gray-500 dark:text-slate-400" />
        <span className="hidden sm:inline">Fila</span>
      </button>

      {/* Botón para buscar e insertar GIF desde GIPHY */}
      {onOpenGiphyModal && (
        <button
          type="button"
          onClick={onOpenGiphyModal}
          className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-pink-600 dark:text-pink-400 hover:bg-pink-50 dark:hover:bg-pink-950/40 transition-colors"
          title="Buscar e insertar GIF de GIPHY"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>GIF</span>
        </button>
      )}

      {/* Botón para abrir / alternar Calculadora y Balance de Finanzas */}
      {onToggleCalculator && (
        <button
          type="button"
          onClick={onToggleCalculator}
          className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors"
          title="Abrir calculadora y balance de ingresos/egresos"
        >
          <Calculator className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Calc</span>
        </button>
      )}

      {isUploadingImage && (
        <span className="text-[11px] text-blue-600 font-medium animate-pulse ml-2">
          {uploadStatusText || 'Subiendo imagen...'}
        </span>
      )}
    </div>
  )
}
