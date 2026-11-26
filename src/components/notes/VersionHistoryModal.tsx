import { useState, useMemo, useEffect } from 'react'
import type { Note } from '@/types/note.types'
import {
  History,
  RotateCcw,
  Clock,
  X,
  AlertCircle,
} from 'lucide-react'
import { historyService, type NoteVersion } from '@/services/history.service'
import { extractPlainText, formatDate } from '@/lib/utils'

interface VersionHistoryModalProps {
  isOpen: boolean
  onClose: () => void
  note: Note
  onRestore: (version: NoteVersion) => Promise<void>
}

export function VersionHistoryModal({
  isOpen,
  onClose,
  note,
  onRestore,
}: VersionHistoryModalProps) {
  const noteId = note?.id
  const versions = useMemo(() => {
    if (!isOpen || !noteId) return []
    return historyService.getHistory(noteId)
  }, [isOpen, noteId])

  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(null)
  const [restoring, setRestoring] = useState(false)

  // Cerrar al presionar la tecla Escape
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const activeId = selectedVersionId || (versions.length > 0 ? versions[0].id : null)
  const selectedVersion = versions.find((v) => v.id === activeId) || null
  const selectedText = selectedVersion ? extractPlainText(selectedVersion.content) : ''

  const handleRestore = async () => {
    if (!selectedVersion) return
    setRestoring(true)
    try {
      await onRestore(selectedVersion)
      onClose()
    } finally {
      setRestoring(false)
    }
  }

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-150"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl rounded-2xl border border-border bg-surface-card p-5 shadow-2xl transition-all max-h-[85vh] flex flex-col text-foreground"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-border shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-500/10 text-purple-500">
              <History className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">
                Historial de Versiones (Time Machine)
              </h2>
              <p className="text-[11px] text-muted-foreground truncate max-w-sm">
                "{note.title || 'Sin título'}" • {versions.length} puntos de control guardados
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-surface-hover hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Contenido dividido en Lista de versiones y Previsualizador */}
        {versions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center text-gray-400 dark:text-slate-500">
            <Clock className="h-10 w-10 text-gray-300 dark:text-slate-700 mb-2" />
            <p className="text-xs font-semibold text-gray-600 dark:text-slate-300">
              Aún no hay versiones anteriores guardadas
            </p>
            <p className="text-[11px] text-gray-400 dark:text-slate-500 max-w-xs mt-1">
              Las versiones se generan automáticamente cada vez que editas y guardas notas en Apuntes.
            </p>
          </div>
        ) : (
          <div className="flex-1 flex gap-4 my-4 overflow-hidden min-h-[300px]">
            {/* Lista lateral de versiones */}
            <div className="w-64 shrink-0 overflow-y-auto border-r border-gray-100 dark:border-slate-800 pr-3 space-y-1.5">
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block mb-1">
                Puntos de control
              </span>
              {versions.map((v, idx) => {
                const isSelected = v.id === activeId
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVersionId(v.id)}
                    className={`w-full text-left rounded-xl p-2.5 transition-all border ${
                      isSelected
                        ? 'border-purple-500 bg-purple-50 dark:bg-purple-950/40 text-purple-900 dark:text-purple-100 font-semibold shadow-2xs'
                        : 'border-transparent hover:bg-gray-50 dark:hover:bg-slate-800/60 text-gray-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-0.5">
                      <span className="truncate">{idx === 0 ? 'Versión actual' : `Versión anterior #${versions.length - idx}`}</span>
                      <span className="text-[10px] text-gray-400 font-normal">
                        {formatDate(v.timestamp)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-gray-400 dark:text-slate-500 font-normal">
                      <span>{v.words} palabras</span>
                      <span>•</span>
                      <span>{v.chars} car.</span>
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Previsualizador de la versión seleccionada */}
            <div className="flex-1 overflow-y-auto pl-2 flex flex-col justify-between">
              {selectedVersion ? (
                <div>
                  <div className="flex items-center justify-between pb-2 mb-3 border-b border-gray-100 dark:border-slate-800">
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 dark:text-slate-100">
                        {selectedVersion.title || 'Sin título'}
                      </h3>
                      <span className="text-[10px] text-gray-400">
                        Registrado el {new Date(selectedVersion.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleRestore}
                      disabled={restoring}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-purple-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-purple-700 disabled:opacity-50 transition-colors"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{restoring ? 'Restaurando...' : 'Restaurar esta versión'}</span>
                    </button>
                  </div>

                  <div className="text-xs text-gray-700 dark:text-slate-300 leading-relaxed font-mono whitespace-pre-wrap bg-gray-50/50 dark:bg-slate-800/30 p-3.5 rounded-xl border border-gray-200/80 dark:border-slate-800 max-h-[320px] overflow-y-auto">
                    {selectedText || 'Nota vacía en esta versión.'}
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-xs text-gray-400">
                  Selecciona una versión para previsualizarla
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-border shrink-0">
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <AlertCircle className="h-3.5 w-3.5" />
            <span>Al restaurar una versión, se creará un nuevo punto de control para que nunca pierdas datos.</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-1.5 text-xs font-semibold text-foreground hover:bg-surface-hover transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  )
}
