import { useEffect, useState, useCallback, useRef } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import Dropcursor from '@tiptap/extension-dropcursor'
import type { Note } from '@/types/note.types'
import { useWorkspaceStore } from '@/stores/workspace.store'
import { useThemeStore } from '@/stores/theme.store'
import { storageService } from '@/services/storage.service'
import { useLightboxStore } from '@/stores/lightbox.store'
import { EditorToolbar } from './EditorToolbar'
import { CustomImage } from './CustomImageExtension'
import { CustomTaskItem } from './CustomTaskExtension'
import { CalculatorExtension } from './CalculatorExtension'
import { CalloutExtension } from './CalloutExtension'
import { ToggleExtension } from './ToggleExtension'
import { SlashCommandMenu } from './SlashCommandMenu'
import { ImageLightbox } from './ImageLightbox'
import { GiphyPickerModal } from './GiphyPickerModal'
import { FinanceSummaryBar } from './FinanceSummaryBar'
import type { GiphyItem } from '@/services/giphy.service'
import { Loader2, Hash, X, Plus, Sparkles } from 'lucide-react'

interface NoteEditorProps {
  note: Note
}

const ACCENT_DOTS = [
  { label: 'Sin color', value: null },
  { label: 'Azul', value: '#3b82f6' },
  { label: 'Esmeralda', value: '#10b981' },
  { label: 'Ámbar', value: '#f59e0b' },
  { label: 'Rosa', value: '#ec4899' },
  { label: 'Violeta', value: '#8b5cf6' },
]

export function NoteEditor({ note }: NoteEditorProps) {
  const { updateNoteLocal, saveNoteRemote, setNoteTags, setNoteColor, setNoteCover } =
    useWorkspaceStore()
  const { editorFont, editorWidth, isFocusMode } = useThemeStore()
  const { isOpen, src, alt, closeLightbox } = useLightboxStore()

  const [title, setTitle] = useState(note.title)
  const [tagInput, setTagInput] = useState('')
  const [showTagInput, setShowTagInput] = useState(false)
  const [isUploadingImage, setIsUploadingImage] = useState(false)
  const [uploadStatusText, setUploadStatusText] = useState('')
  const [isGiphyModalOpen, setIsGiphyModalOpen] = useState(false)
  const [giphyTarget, setGiphyTarget] = useState<'editor' | 'cover'>('editor')
  const [showFinanceBar, setShowFinanceBar] = useState(false)

  const handleSelectGiphy = async (item: GiphyItem) => {
    const mediaUrl = item.originalUrl || item.previewUrl
    if (giphyTarget === 'cover') {
      await setNoteCover(note.id, mediaUrl)
      setGiphyTarget('editor')
      return
    }

    if (!editor) return

    editor
      .chain()
      .focus()
      .setImage({
        src: mediaUrl,
        alt: item.title,
        width: '60%',
        alignment: 'center',
        isRowItem: false,
        offsetX: 0,
        offsetY: 0,
      })
      .createParagraphNear()
      .run()

    const currentContent = editor.getJSON()
    updateNoteLocal(note.id, { content: currentContent })
    saveNoteRemote(note.id, { content: currentContent })
  }

  const slashFileInputRef = useRef<HTMLInputElement>(null)
  const uploadCallbackRef = useRef<((files: File[], inRow?: boolean) => Promise<void>) | null>(null)

  const fontClass =
    editorFont === 'serif'
      ? 'font-serif'
      : editorFont === 'mono'
      ? 'font-mono'
      : 'font-sans'

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Dropcursor.configure({
        color: '#2563eb',
        width: 2,
      }),
      CustomImage.configure({
        inline: false,
      }),
      CustomTaskItem,
      CalculatorExtension,
      CalloutExtension,
      ToggleExtension,
      Placeholder.configure({
        placeholder:
          'Escribe tus ideas, presiona "/" para insertar bloques rápidos o pega imágenes...',
      }),
    ],
    content: note.content,
    editorProps: {
      attributes: {
        class:
          'prose prose-stone dark:prose-invert max-w-none focus:outline-none min-h-[500px] pb-64 text-gray-800 dark:text-slate-200 text-sm leading-relaxed',
      },
      handlePaste: (_view, event) => {
        const items = event.clipboardData?.items
        if (items) {
          const imageFiles: File[] = []
          for (let i = 0; i < items.length; i++) {
            if (items[i].type.startsWith('image/')) {
              const file = items[i].getAsFile()
              if (file) imageFiles.push(file)
            }
          }
          if (imageFiles.length > 0) {
            event.preventDefault()
            uploadCallbackRef.current?.(imageFiles, false)
            return true
          }
        }
        return false
      },
      handleDrop: (_view, event, _slice, moved) => {
        if (!moved && event.dataTransfer?.files?.length) {
          const files = Array.from(event.dataTransfer.files).filter((f) =>
            f.type.startsWith('image/')
          )
          if (files.length > 0) {
            event.preventDefault()
            uploadCallbackRef.current?.(files, false)
            return true
          }
        }
        return false
      },
    },
    onUpdate: ({ editor: currentEditor }) => {
      const json = currentEditor.getJSON()
      updateNoteLocal(note.id, { content: json })
      saveNoteRemote(note.id, { content: json })
    },
  })

  const handleMultipleImages = useCallback(
    async (files: File[], inRow = false) => {
      if (!files.length) return

      try {
        setIsUploadingImage(true)
        const total = files.length

        for (let i = 0; i < total; i++) {
          const file = files[i]
          setUploadStatusText(
            total > 1
              ? `Subiendo imagen ${i + 1} de ${total}...`
              : 'Optimizando y subiendo imagen...'
          )

          const imageUrl = await storageService.uploadNoteImage(note.id, file)

          if (editor) {
            const isRowItem = inRow || (total >= 2 && inRow)
            const width = isRowItem ? (total >= 3 ? '31%' : '48%') : '60%'

            editor
              .chain()
              .focus()
              .setImage({
                src: imageUrl,
                alt: file.name.replace(/\.[^/.]+$/, ''),
                width,
                alignment: isRowItem ? 'left' : 'center',
                isRowItem,
                offsetX: 0,
                offsetY: 0,
              })
              .createParagraphNear()
              .run()
          }
        }

        if (editor) {
          const currentContent = editor.getJSON()
          updateNoteLocal(note.id, { content: currentContent })
          saveNoteRemote(note.id, { content: currentContent })
        }
      } catch (err: any) {
        alert(err.message || 'Error al procesar y subir las imágenes')
      } finally {
        setIsUploadingImage(false)
        setUploadStatusText('')
      }
    },
    [note.id, updateNoteLocal, saveNoteRemote, editor]
  )

  useEffect(() => {
    uploadCallbackRef.current = handleMultipleImages
  }, [handleMultipleImages])

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTitle = e.target.value
    setTitle(newTitle)
    updateNoteLocal(note.id, { title: newTitle })
    saveNoteRemote(note.id, { title: newTitle })
  }

  const tags = note.tags || []

  const handleAddTag = async (e: React.FormEvent) => {
    e.preventDefault()
    const clean = tagInput
      .trim()
      .replace(/^#+/, '')
      .toLowerCase()
    if (!clean) {
      setShowTagInput(false)
      return
    }
    if (!tags.includes(clean)) {
      await setNoteTags(note.id, [...tags, clean])
    }
    setTagInput('')
    setShowTagInput(false)
  }

  const handleRemoveTag = async (tagToRemove: string) => {
    await setNoteTags(
      note.id,
      tags.filter((t) => t !== tagToRemove)
    )
  }

  return (
    <div className={`relative flex h-full flex-col bg-white dark:bg-slate-900 transition-colors ${fontClass}`}>
      {/* Barra de herramientas minimalista */}
      <EditorToolbar
        editor={editor}
        onImagesUpload={handleMultipleImages}
        onOpenGiphyModal={() => setIsGiphyModalOpen(true)}
        onToggleCalculator={() => setShowFinanceBar((prev) => !prev)}
        isUploadingImage={isUploadingImage}
        uploadStatusText={uploadStatusText}
      />

      {/* Input oculto para subir imagen desde comando "/" */}
      <input
        type="file"
        ref={slashFileInputRef}
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files || [])
          if (files.length) {
            handleMultipleImages(files, false)
            e.target.value = ''
          }
        }}
      />

      {/* Área del documento con scroll fluido */}
      <div
        onClick={(e) => {
          if (e.target === e.currentTarget && editor) {
            editor.commands.focus('end')
          }
        }}
        className={`flex-1 overflow-y-auto px-6 py-6 md:px-12 md:py-8 mx-auto w-full cursor-text transition-all ${
          editorWidth === 'wide'
            ? 'max-w-full'
            : isFocusMode
            ? 'max-w-3xl'
            : 'max-w-4xl'
        }`}
      >
        {/* Banner / Portada de la nota (GIF o Imagen) */}
        {note.cover_url ? (
          <div className="relative group w-full h-36 sm:h-52 rounded-2xl overflow-hidden border border-gray-200/80 dark:border-slate-800 mb-5 shadow-xs">
            <img
              src={note.cover_url}
              alt="Portada de la nota"
              className="w-full h-full object-cover"
            />
            <div className="absolute top-3 right-3 flex items-center gap-1.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity bg-black/60 backdrop-blur-sm rounded-xl p-1.5">
              <button
                type="button"
                onClick={() => {
                  setGiphyTarget('cover')
                  setIsGiphyModalOpen(true)
                }}
                className="flex items-center gap-1 text-xs font-medium text-white hover:text-pink-300 px-2 py-1 rounded-lg hover:bg-white/10 transition-colors"
              >
                <Sparkles className="h-3.5 w-3.5 text-pink-400" />
                <span>Cambiar banner</span>
              </button>
              <button
                type="button"
                onClick={() => setNoteCover(note.id, null)}
                className="flex items-center gap-1 text-xs font-medium text-white hover:text-red-300 px-2 py-1 rounded-lg hover:bg-white/10 transition-colors"
                title="Quitar banner"
              >
                <X className="h-3.5 w-3.5" />
                <span>Quitar</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="mb-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setGiphyTarget('cover')
                setIsGiphyModalOpen(true)
              }}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-gray-500 hover:text-pink-600 hover:bg-pink-50 dark:hover:bg-pink-950/40 dark:text-slate-400 dark:hover:text-pink-400 transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5 text-pink-500" />
              <span>Añadir banner / portada</span>
            </button>
          </div>
        )}

        {/* Título de la nota */}
        <input
          type="text"
          value={title}
          onChange={handleTitleChange}
          placeholder="Sin título"
          className="w-full text-2xl md:text-3xl font-bold tracking-tight text-gray-900 dark:text-slate-100 placeholder-gray-300 dark:placeholder-slate-600 border-none outline-none focus:ring-0 mb-2 bg-transparent"
        />

        {/* Barra sutil de etiquetas (#tags) y color de tarjeta */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5 pb-3 border-b border-gray-100 dark:border-slate-800/70">
          <div className="flex flex-wrap items-center gap-1.5">
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-lg bg-gray-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-medium text-gray-600 dark:text-slate-300"
              >
                <Hash className="h-2.5 w-2.5 text-blue-500" />
                {tag}
                <button
                  type="button"
                  onClick={() => handleRemoveTag(tag)}
                  className="text-gray-400 hover:text-red-500 transition-colors"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </span>
            ))}

            {showTagInput ? (
              <form onSubmit={handleAddTag} className="inline-flex items-center">
                <input
                  type="text"
                  autoFocus
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onBlur={handleAddTag}
                  placeholder="etiqueta..."
                  className="w-24 rounded-lg border border-blue-400 bg-white dark:bg-slate-800 px-2 py-0.5 text-xs text-gray-800 dark:text-slate-100 focus:outline-none"
                />
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setShowTagInput(true)}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-xs text-gray-400 dark:text-slate-500 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-600 dark:hover:text-slate-300 transition-colors"
              >
                <Plus className="h-3 w-3" />
                <span>Etiqueta</span>
              </button>
            )}
          </div>

          {/* Puntos de color de acento rápido */}
          <div className="flex items-center gap-1.5">
            {ACCENT_DOTS.map((dot) => {
              const isSelected = (note.color || null) === dot.value
              return (
                <button
                  key={dot.label}
                  type="button"
                  title={dot.label}
                  onClick={() => setNoteColor(note.id, dot.value)}
                  style={{
                    backgroundColor: dot.value || 'transparent',
                  }}
                  className={`h-3.5 w-3.5 rounded-full border transition-transform hover:scale-125 ${
                    !dot.value
                      ? 'border-gray-300 dark:border-slate-600'
                      : 'border-transparent'
                  } ${isSelected ? 'ring-2 ring-offset-1 dark:ring-offset-slate-900 ring-blue-500 scale-110' : ''}`}
                />
              )
            })}
          </div>
        </div>

        {/* Barra inteligente de finanzas y calculadora en tiempo real */}
        <FinanceSummaryBar
          editor={editor}
          forceOpen={showFinanceBar}
          onToggleForceOpen={() => setShowFinanceBar((prev) => !prev)}
        />

        {/* Editor de Tiptap */}
        <EditorContent editor={editor} />

        {/* Menú flotante de comandos con barra inclinada (/) */}
        <SlashCommandMenu
          editor={editor}
          onRequestImageUpload={() => slashFileInputRef.current?.click()}
          onRequestGiphyModal={() => setIsGiphyModalOpen(true)}
        />
      </div>

      {/* Modal buscador de GIFs de GIPHY */}
      <GiphyPickerModal
        isOpen={isGiphyModalOpen}
        onClose={() => setIsGiphyModalOpen(false)}
        onSelectGif={handleSelectGiphy}
      />

      {/* Notificación flotante de subida/progreso */}
      {isUploadingImage && (
        <div className="absolute bottom-5 right-5 z-20 flex items-center gap-2 rounded-xl bg-gray-900/90 px-3.5 py-2 text-xs font-medium text-white shadow-xl backdrop-blur-sm animate-in fade-in">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-400" />
          <span>{uploadStatusText || 'Optimizando y subiendo imagen...'}</span>
        </div>
      )}

      {/* Modal Lightbox de Vista Ampliada (Doble clic) */}
      <ImageLightbox
        src={isOpen ? src : null}
        alt={alt}
        onClose={closeLightbox}
      />
    </div>
  )
}
