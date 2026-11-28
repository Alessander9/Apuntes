import { useState } from 'react'
import {
  ArrowLeft,
  Check,
  Cloud,
  AlertCircle,
  FileText,
  Clock,
  Lock,
  CheckSquare,
  PanelLeftOpen,
  Users,
  X,
} from 'lucide-react'
import { useWorkspaceStore } from '@/stores/workspace.store'
import { useThemeStore } from '@/stores/theme.store'
import { useShareModalStore } from '@/stores/shareModal.store'
import { NoteActions } from '@/components/notes/NoteActions'
import { NoteEditor } from '@/components/editor/NoteEditor'
import { NoteTabsBar } from './NoteTabsBar'
import { getNoteStats, formatDate } from '@/lib/utils'
import type { Note } from '@/types/note.types'

function LockedNoteScreen({ note }: { note: Note }) {
  const { unlockNoteSession } = useWorkspaceStore()
  const [pinAttempt, setPinAttempt] = useState('')
  const [error, setError] = useState(false)

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault()
    if (pinAttempt === note.lock_pin) {
      unlockNoteSession(note.id)
      setPinAttempt('')
      setError(false)
    } else {
      setError(true)
    }
  }

  return (
    <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 dark:bg-amber-950/50 text-amber-500 border border-amber-200/60 dark:border-amber-800/50 mb-4 shadow-xs">
        <Lock className="h-6 w-6" />
      </div>
      <h2 className="text-base font-semibold text-gray-800 dark:text-slate-100">
        Nota protegida con PIN
      </h2>
      <p className="mt-1 text-xs text-gray-400 dark:text-slate-400 max-w-xs">
        Ingresa el código PIN para visualizar y editar "{note.title || 'Sin título'}".
      </p>

      <form onSubmit={handleUnlock} className="mt-4 flex flex-col items-center gap-2 w-full max-w-xs">
        <input
          type="password"
          autoFocus
          value={pinAttempt}
          onChange={(e) => {
            setPinAttempt(e.target.value)
            setError(false)
          }}
          placeholder="Código PIN..."
          className="w-48 rounded-xl border border-gray-300 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 px-3.5 py-2 text-center text-sm tracking-widest font-semibold text-gray-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
        />
        {error && (
          <span className="text-xs text-red-600 dark:text-red-400">
            PIN incorrecto, inténtalo de nuevo
          </span>
        )}
        <button
          type="submit"
          className="mt-1 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition-colors"
        >
          Desbloquear nota
        </button>
      </form>
    </div>
  )
}

export function EditorPanel() {
  const {
    getActiveNote,
    folders,
    syncStatus,
    setMobileView,
    createNote,
    closeActiveNote,
    unlockedNoteIds,
    onlinePeers,
  } = useWorkspaceStore()
  const { isFocusMode, toggleFocusMode } = useThemeStore()
  const { openShareNote, openShareFolder } = useShareModalStore()
  const activeNote = getActiveNote()

  if (!activeNote) {
    return (
      <div className="flex h-full w-full flex-col bg-surface-app transition-colors">
        <NoteTabsBar />
        <div className="flex flex-1 flex-col items-center justify-center p-6 text-center text-muted-foreground">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-card border border-border mb-4 shadow-sm">
            <FileText className="h-8 w-8 text-muted-foreground/60" />
          </div>
          <h2 className="text-base font-semibold text-foreground">
            Ninguna nota seleccionada
          </h2>
          <p className="mt-1 text-xs text-muted-foreground max-w-xs leading-relaxed">
            Selecciona una nota de la lista para abrirla, o presiona{' '}
            <kbd className="rounded bg-surface-hover border border-border px-1.5 py-0.5 text-[10px] text-foreground font-mono">
              Ctrl+K
            </kbd>{' '}
            para buscar o crear una nueva.
          </p>
          <button
            type="button"
            onClick={() => createNote()}
            className="mt-4 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition-colors cursor-pointer"
          >
            Crear nueva nota
          </button>
        </div>
      </div>
    )
  }

  const isLocked =
    Boolean(activeNote.lock_pin) && !unlockedNoteIds.includes(activeNote.id)
  const parentFolder = folders.find((f) => f.id === activeNote.folder_id)
  const isShared = Boolean(activeNote.is_shared || parentFolder?.is_shared)
  const stats = getNoteStats(activeNote.content)

  return (
    <div className="flex h-full w-full flex-col bg-surface-app transition-colors">
      {/* Barra de Pestañas de Notas Abiertas */}
      <NoteTabsBar />

      {/* Top Bar / Header de la Nota */}
      <div className="flex items-center justify-between gap-2 overflow-x-auto border-b border-border px-3 sm:px-4 py-2">
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Volver a la lista en móvil */}
          <button
            onClick={() => setMobileView('list')}
            className="md:hidden rounded-lg p-1 text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          {/* Salir de Modo Enfoque si está activo */}
          {isFocusMode && (
            <button
              onClick={toggleFocusMode}
              title="Mostrar paneles laterales"
              className="hidden md:inline-flex items-center gap-1.5 rounded-lg bg-purple-50 dark:bg-purple-950/60 px-2.5 py-1 text-xs font-medium text-purple-600 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/60 transition-colors"
            >
              <PanelLeftOpen className="h-3.5 w-3.5" />
              <span>Salir de Enfoque</span>
            </button>
          )}

          {/* Indicador de Sincronización */}
          <div className="flex items-center gap-1.5 text-xs">
            {syncStatus === 'saving' && (
              <span className="flex items-center gap-1 text-gray-400 dark:text-slate-400 animate-pulse">
                <Cloud className="h-3.5 w-3.5 animate-bounce" />
                <span>Guardando...</span>
              </span>
            )}
            {syncStatus === 'saved' && (
              <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                <Check className="h-3.5 w-3.5" />
                <span>Guardado</span>
              </span>
            )}
            {syncStatus === 'error' && (
              <span className="flex items-center gap-1 text-red-500 dark:text-red-400">
                <AlertCircle className="h-3.5 w-3.5" />
                <span>Error al guardar</span>
              </span>
            )}
            {syncStatus === 'idle' && (
              <span className="text-gray-400 dark:text-slate-500">Listo</span>
            )}
          </div>

          {/* Indicador en vivo si la nota o carpeta es colaborativa */}
          {isShared && (
            <button
              type="button"
              onClick={() =>
                parentFolder?.is_shared
                  ? openShareFolder(parentFolder.id)
                  : openShareNote(activeNote.id)
              }
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/70 dark:border-emerald-800/60 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100/80 transition-colors"
              title="Gestionar acceso colaborativo"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <Users className="h-3 w-3" />
              <span>
                Compartida ({Math.max(1, onlinePeers.length)} en vivo)
              </span>
            </button>
          )}
        </div>

        {/* Acciones de Nota y botón de Cerrar */}
        <div className="flex items-center gap-1.5 shrink-0">
          <NoteActions note={activeNote} />
          <div className="h-4 w-[1px] bg-border mx-0.5" />
          <button
            type="button"
            onClick={closeActiveNote}
            title="Cerrar nota (Esc)"
            aria-label="Cerrar nota actual"
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-surface-hover hover:text-foreground transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Cuerpo o Pantalla de Bloqueo PIN */}
      <div className="flex-1 overflow-hidden">
        {isLocked ? (
          <LockedNoteScreen key={`lock-${activeNote.id}`} note={activeNote} />
        ) : (
          <NoteEditor key={activeNote.id} note={activeNote} />
        )}
      </div>

      {/* Barra inferior de estadísticas estilo Simplenote/UpNote */}
      <div className="flex items-center justify-between border-t border-gray-100 dark:border-slate-800/80 bg-gray-50/40 dark:bg-slate-900/80 px-5 py-1.5 text-[11px] text-gray-400 dark:text-slate-500 select-none">
        <div className="flex items-center gap-3">
          <span>{stats.words} palabras</span>
          <span>•</span>
          <span>{stats.chars} caracteres</span>
          {stats.tasks.total > 0 && (
            <>
              <span>•</span>
              <span className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 font-medium">
                <CheckSquare className="h-3 w-3" />
                {stats.tasks.completed}/{stats.tasks.total} tareas
              </span>
            </>
          )}
          <span className="hidden sm:inline">•</span>
          <span className="hidden sm:inline-flex items-center gap-1">
            <Clock className="h-3 w-3" />
            ~{stats.readingMinutes} min de lectura
          </span>
        </div>
        <div>
          <span>Actualizado: {formatDate(activeNote.updated_at)}</span>
        </div>
      </div>
    </div>
  )
}
