import { useEffect } from 'react'
import { Trash2, AlertTriangle, Info, X } from 'lucide-react'
import { useConfirmStore } from '@/stores/confirm.store'

export function ConfirmModal() {
  const { isOpen, options, handleConfirm, handleCancel } = useConfirmStore()

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        handleCancel()
      } else if (e.key === 'Enter') {
        e.preventDefault()
        handleConfirm()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, handleConfirm, handleCancel])

  if (!isOpen) return null

  const isDanger = options.variant === 'danger'
  const isWarning = options.variant === 'warning'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-150"
      onClick={handleCancel}
    >
      <div
        className="w-full max-w-sm rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 shadow-2xl transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                isDanger
                  ? 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400'
                  : isWarning
                    ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400'
                    : 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400'
              }`}
            >
              {isDanger ? (
                <Trash2 className="h-5 w-5" />
              ) : isWarning ? (
                <AlertTriangle className="h-5 w-5" />
              ) : (
                <Info className="h-5 w-5" />
              )}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-slate-100">
                {options.title}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCancel}
            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-600 dark:hover:text-slate-200 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-gray-600 dark:text-slate-300">
          {options.description}
        </p>

        <div className="mt-5 flex justify-end gap-2 border-t border-gray-100 dark:border-slate-700/70 pt-3.5">
          <button
            type="button"
            onClick={handleCancel}
            className="rounded-xl px-3.5 py-2 text-xs font-medium text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
          >
            {options.cancelText || 'Cancelar'}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className={`rounded-xl px-4 py-2 text-xs font-medium text-white shadow-sm transition-colors ${
              isDanger
                ? 'bg-red-600 hover:bg-red-700'
                : isWarning
                  ? 'bg-amber-600 hover:bg-amber-700'
                  : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {options.confirmText || 'Confirmar'}
          </button>
        </div>
      </div>
    </div>
  )
}

