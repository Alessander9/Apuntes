import { useState } from 'react'
import { X, Check, Sparkles } from 'lucide-react'
import {
  FOLDER_ICONS,
  FOLDER_COLORS,
  FolderIconBadge,
} from './folderConstants'
import { GiphyPickerModal } from '@/components/editor/GiphyPickerModal'
import type { GiphyItem } from '@/services/giphy.service'

export interface CreateFolderDialogProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: {
    name: string
    icon: string
    color: string
    cover_url?: string | null
  }) => Promise<void>
  initialName?: string
  initialIcon?: string
  initialColor?: string
  initialCoverUrl?: string | null
  title?: string
}

function CreateFolderDialogForm({
  onClose,
  onSubmit,
  initialName = '',
  initialIcon = 'folder',
  initialColor = '#3b82f6',
  initialCoverUrl = null,
  title = 'Nueva Carpeta',
}: Omit<CreateFolderDialogProps, 'isOpen'>) {
  const [name, setName] = useState(initialName)
  const [icon, setIcon] = useState(initialIcon)
  const [color, setColor] = useState(initialColor)
  const [coverUrl, setCoverUrl] = useState<string | null>(initialCoverUrl)
  const [isGiphyModalOpen, setIsGiphyModalOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    setLoading(true)
    setError(null)
    try {
      await onSubmit({
        name: name.trim(),
        icon,
        color,
        cover_url: coverUrl,
      })
      onClose()
    } catch (err: any) {
      setError(err.message || 'Error al guardar la carpeta')
    } finally {
      setLoading(false)
    }
  }

  const handleSelectGif = (item: GiphyItem) => {
    const selectedUrl = item.originalUrl || item.previewUrl
    setCoverUrl(selectedUrl)
    setIsGiphyModalOpen(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-150">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 shadow-2xl transition-all max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-2.5 text-gray-800 dark:text-gray-100 font-semibold text-sm">
            {coverUrl ? (
              <div className="relative h-7 w-7 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 shadow-sm shrink-0">
                <img src={coverUrl} alt="" className="h-full w-full object-cover" />
              </div>
            ) : (
              <div
                className="flex h-7 w-7 items-center justify-center rounded-lg shadow-sm shrink-0"
                style={{ backgroundColor: `${color}15`, color }}
              >
                <FolderIconBadge iconId={icon} className="h-4 w-4" />
              </div>
            )}
            <span>{title}</span>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Nombre de la carpeta */}
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1.5">
              Nombre de la carpeta
            </label>
            <input
              type="text"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Proyectos, Ideas, Finanzas, Música..."
              className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2 text-sm text-gray-900 dark:text-gray-100 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500"
            />
            {error && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>}
          </div>

          {/* Selector de Color (Paleta extendida de 24 colores) */}
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-2">
              Color temático
            </label>
            <div className="flex flex-wrap gap-2 max-h-24 overflow-y-auto p-1 rounded-xl bg-gray-50/70 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800">
              {FOLDER_COLORS.map((c) => {
                const isSelected = color.toLowerCase() === c.hex.toLowerCase()
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setColor(c.hex)}
                    title={c.label}
                    style={{ backgroundColor: c.hex }}
                    className={`relative h-6 w-6 rounded-full transition-transform hover:scale-115 flex items-center justify-center shrink-0 ${
                      isSelected
                        ? 'ring-2 ring-offset-2 dark:ring-offset-gray-900 ring-gray-400 scale-110 shadow-sm'
                        : ''
                    }`}
                  >
                    {isSelected && <Check className="h-3 w-3 text-white stroke-[3]" />}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Selector de Icono o GIF animado */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-300">
                Icono de carpeta
              </label>
              <button
                type="button"
                onClick={() => setIsGiphyModalOpen(true)}
                className="inline-flex items-center gap-1 text-xs font-medium text-pink-600 dark:text-pink-400 hover:text-pink-700 hover:bg-pink-50 dark:hover:bg-pink-950/40 px-2 py-0.5 rounded-lg transition-colors"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{coverUrl ? 'Cambiar GIF' : 'Añadir GIF de icono'}</span>
              </button>
            </div>

            {/* Si tiene GIF asignado, mostrar tarjeta destacada */}
            {coverUrl && (
              <div className="mb-2.5 flex items-center justify-between rounded-xl border border-pink-200 dark:border-pink-900/60 bg-pink-50/50 dark:bg-pink-950/30 p-2.5 animate-in fade-in">
                <div className="flex items-center gap-2.5">
                  <div className="relative h-9 w-9 rounded-lg overflow-hidden border border-pink-300 dark:border-pink-800 bg-white dark:bg-slate-900 shadow-2xs shrink-0">
                    <img src={coverUrl} alt="GIF de carpeta" className="h-full w-full object-cover" />
                    <span className="absolute bottom-0.5 right-0.5 rounded bg-black/70 px-1 py-0.2 text-[7px] font-black uppercase text-white tracking-wider">
                      GIF
                    </span>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-800 dark:text-slate-100">GIF Animado seleccionado</p>
                    <p className="text-[11px] text-gray-500 dark:text-slate-400">Se mostrará como el icono animado de la carpeta</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setIsGiphyModalOpen(true)}
                    className="px-2 py-1 text-xs font-medium rounded-lg bg-pink-600 text-white hover:bg-pink-700 transition-colors shadow-2xs"
                  >
                    Cambiar
                  </button>
                  <button
                    type="button"
                    onClick={() => setCoverUrl(null)}
                    title="Quitar GIF y volver a icono vectorial"
                    className="p-1 rounded-lg text-gray-400 hover:text-red-500 hover:bg-white dark:hover:bg-slate-800 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Parrilla de Iconos Vectoriales (52 iconos en total) */}
            <div className="grid grid-cols-8 gap-1.5 max-h-36 overflow-y-auto p-1.5 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-800">
              {FOLDER_ICONS.map((item) => {
                const ItemIcon = item.Icon
                const isSelected = !coverUrl && icon === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setIcon(item.id)
                      setCoverUrl(null) // Si selecciona un icono vectorial, se limpia el GIF
                    }}
                    title={item.label}
                    style={
                      isSelected
                        ? {
                            backgroundColor: `${color}20`,
                            color,
                            borderColor: `${color}60`,
                          }
                        : {}
                    }
                    className={`flex h-8 w-8 items-center justify-center rounded-lg border text-gray-600 dark:text-gray-400 transition-all hover:bg-white dark:hover:bg-gray-700 hover:shadow-xs ${
                      isSelected
                        ? 'border-2 shadow-xs font-bold scale-105'
                        : 'border-transparent hover:text-gray-900 dark:hover:text-gray-200'
                    }`}
                  >
                    <ItemIcon className="h-4 w-4" />
                  </button>
                )
              })}
            </div>
          </div>

          {/* Vista previa en tiempo real */}
          <div className="rounded-xl bg-gray-50 dark:bg-gray-800/60 p-2.5 border border-gray-100 dark:border-gray-800">
            <span className="text-[10px] font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider block mb-1.5">
              Vista previa en la barra lateral
            </span>
            <div className="flex items-center gap-2.5 rounded-lg bg-white dark:bg-gray-900 px-3 py-2 border border-gray-200 dark:border-gray-700 shadow-xs">
              {coverUrl ? (
                <div className="relative h-5 w-5 shrink-0 overflow-hidden rounded-md border border-gray-200/80 dark:border-slate-700 bg-gray-100 dark:bg-slate-800 shadow-xs">
                  <img src={coverUrl} alt="" className="h-full w-full object-cover" />
                  <span className="absolute bottom-0 right-0 rounded-xs bg-black/60 px-0.5 text-[6px] font-black text-white">
                    GIF
                  </span>
                </div>
              ) : (
                <div
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md"
                  style={{ backgroundColor: `${color}20`, color }}
                >
                  <FolderIconBadge iconId={icon} className="h-3.5 w-3.5" />
                </div>
              )}
              <span className="text-xs font-medium text-gray-800 dark:text-gray-100 truncate">
                {name.trim() || 'Nombre de la carpeta'}
              </span>
              <span className="ml-auto text-[10px] text-gray-400 dark:text-gray-500">0 notas</span>
            </div>
          </div>

          {/* Botones de acción */}
          <div className="flex justify-end gap-2 pt-2 border-t border-gray-100 dark:border-gray-800">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl px-4 py-2 text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || !name.trim()}
              className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-medium text-white shadow-sm hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {loading ? 'Guardando...' : 'Guardar Carpeta'}
            </button>
          </div>
        </form>
      </div>

      {/* Buscador interactivo de GIFs de GIPHY para la carpeta */}
      <GiphyPickerModal
        isOpen={isGiphyModalOpen}
        onClose={() => setIsGiphyModalOpen(false)}
        onSelectGif={handleSelectGif}
      />
    </div>
  )
}

export function CreateFolderDialog(props: CreateFolderDialogProps) {
  if (!props.isOpen) return null
  return (
    <CreateFolderDialogForm
      {...props}
      key={`${props.initialName}-${props.initialIcon}-${props.initialColor}-${props.initialCoverUrl}`}
    />
  )
}
