import { X, Sparkles, Check } from 'lucide-react'
import { NOTE_TEMPLATES, type NoteTemplate } from '@/lib/templates'

interface TemplatePickerModalProps {
  isOpen: boolean
  onClose: () => void
  onSelectTemplate: (template: NoteTemplate) => void
}

export function TemplatePickerModal({
  isOpen,
  onClose,
  onSelectTemplate,
}: TemplatePickerModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-150">
      <div className="w-full max-w-xl rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-2xl transition-all max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-800 dark:text-slate-100">
                Plantillas Rápidas
              </h2>
              <p className="text-[11px] text-gray-500 dark:text-slate-400">
                Elige una estructura prediseñada o comienza con una nota en blanco
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Cuadrícula de Plantillas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-4 overflow-y-auto p-1">
          {NOTE_TEMPLATES.map((tmpl) => (
            <div
              key={tmpl.id}
              onClick={() => {
                onSelectTemplate(tmpl)
                onClose()
              }}
              className="group flex flex-col justify-between rounded-xl border border-gray-200/90 dark:border-slate-800 bg-white dark:bg-slate-800/50 p-3.5 hover:border-blue-500 hover:bg-blue-50/30 dark:hover:bg-blue-950/20 transition-all cursor-pointer shadow-2xs hover:shadow-md"
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl shrink-0 group-hover:scale-115 transition-transform">
                  {tmpl.icon}
                </span>
                <div className="min-w-0">
                  <h3 className="text-xs font-bold text-gray-800 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                    {tmpl.name}
                  </h3>
                  <p className="text-[11px] text-gray-500 dark:text-slate-400 leading-relaxed mt-1">
                    {tmpl.description}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between pt-2 border-t border-gray-100 dark:border-slate-800/60 text-[10px] text-gray-400 dark:text-slate-500 font-medium">
                <span>Usar plantilla</span>
                <span className="opacity-0 group-hover:opacity-100 text-blue-600 dark:text-blue-400 transition-opacity flex items-center gap-0.5">
                  Seleccionar <Check className="h-3 w-3" />
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="flex justify-end pt-3 border-t border-gray-100 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-1.5 text-xs font-semibold text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  )
}
