import { useState } from 'react'
import { X, Check } from 'lucide-react'
import {
  FOLDER_ICONS,
  FOLDER_COLORS,
  FolderIconBadge,
} from './folderConstants'

interface CreateFolderDialogProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: { name: string; icon: string; color: string }) => Promise<void>
  initialName?: string
  initialIcon?: string
  initialColor?: string
  title?: string
}

function CreateFolderDialogForm({
  onClose,
  onSubmit,
  initialName = '',
  initialIcon = 'folder',
  initialColor = '#3b82f6',
  title = 'Nueva Carpeta',
}: Omit<CreateFolderDialogProps, 'isOpen'>) {
  const [name, setName] = useState(initialName)
  const [icon, setIcon] = useState(initialIcon)
  const [color, setColor] = useState(initialColor)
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
      })
      onClose()
    } catch (err: any) {
      setError(err.message || 'Error al guardar la carpeta')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-150">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 shadow-2xl transition-all">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-2 text-gray-800 dark:text-gray-100 font-semibold text-sm">
            <div
              className="flex h-7 w-7 items-center justify-center rounded-lg shadow-sm"
              style={{ backgroundColor: `${color}15`, color }}
            >
              <FolderIconBadge iconId={icon} className="h-4 w-4" />
            </div>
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
              placeholder="Ej. Proyectos, Ideas, Personal, Finanzas..."
              className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2 text-sm text-gray-900 dark:text-gray-100 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500"
            />
            {error && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>}
          </div>

          {/* Selector de Color */}
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-2">
              Color temático
            </label>
            <div className="flex flex-wrap gap-2">
              {FOLDER_COLORS.map((c) => {
                const isSelected = color.toLowerCase() === c.hex.toLowerCase()
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setColor(c.hex)}
                    title={c.label}
                    style={{ backgroundColor: c.hex }}
                    className={`relative h-6 w-6 rounded-full transition-transform hover:scale-110 flex items-center justify-center ${
                      isSelected ? 'ring-2 ring-offset-2 dark:ring-offset-gray-900 ring-gray-400 scale-110' : ''
                    }`}
                  >
                    {isSelected && <Check className="h-3 w-3 text-white stroke-[3]" />}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Selector de Icono */}
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-2">
              Icono de carpeta
            </label>
            <div className="grid grid-cols-8 gap-1.5 max-h-36 overflow-y-auto p-1 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-800">
              {FOLDER_ICONS.map((item) => {
                const ItemIcon = item.Icon
                const isSelected = icon === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setIcon(item.id)}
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
            <div className="flex items-center gap-2 rounded-lg bg-white dark:bg-gray-900 px-3 py-2 border border-gray-200 dark:border-gray-700 shadow-xs">
              <FolderIconBadge iconId={icon} className="h-4 w-4 shrink-0 transition-colors" style={{ color }} />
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
    </div>
  )
}

export function CreateFolderDialog(props: CreateFolderDialogProps) {
  if (!props.isOpen) return null
  return <CreateFolderDialogForm {...props} key={`${props.initialName}-${props.initialIcon}-${props.initialColor}`} />
}
