import { Plus, X, Lock, Pin, FileText, XCircle } from 'lucide-react'
import { useWorkspaceStore } from '@/stores/workspace.store'
import type { Note } from '@/types/note.types'

export function NoteTabsBar() {
  const {
    getOpenNotes,
    activeNoteId,
    setActiveNoteId,
    closeNote,
    closeActiveNote,
    closeAllNotes,
    createNote,
  } = useWorkspaceStore()

  const openNotes = getOpenNotes()

  if (openNotes.length === 0) {
    return null
  }

  return (
    <div className="flex items-center justify-between border-b border-border bg-surface-sidebar/60 px-2 select-none overflow-x-auto transition-colors">
      {/* Pestañas de notas abiertas */}
      <div className="flex items-center gap-1 overflow-x-auto py-1 scrollbar-none">
        {openNotes.map((note: Note) => {
          const isActive = note.id === activeNoteId
          const title = note.title.trim() || 'Sin título'

          return (
            <div
              key={note.id}
              role="tab"
              aria-selected={isActive}
              tabIndex={0}
              onClick={() => setActiveNoteId(note.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  setActiveNoteId(note.id)
                }
              }}
              onMouseDown={(e) => {
                // Clic con la rueda central del ratón cierra la pestaña
                if (e.button === 1) {
                  e.preventDefault()
                  closeNote(note.id)
                }
              }}
              title={`${title}${isActive ? ' (Activa)' : ''} - Clic central para cerrar`}
              className={`group flex items-center gap-1.5 rounded-t-lg px-2.5 py-1.5 text-xs transition-all cursor-pointer shrink-0 border-b-2 ${
                isActive
                  ? 'bg-surface-app text-foreground font-medium border-blue-600 shadow-2xs'
                  : 'text-muted-foreground hover:text-foreground hover:bg-surface-hover/70 border-transparent'
              }`}
            >
              {/* Color dot or icon */}
              {note.color ? (
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: note.color }}
                />
              ) : note.lock_pin ? (
                <Lock className="h-3 w-3 text-amber-500 shrink-0" />
              ) : note.is_pinned ? (
                <Pin className="h-3 w-3 text-blue-500 rotate-45 shrink-0" />
              ) : (
                <FileText className="h-3 w-3 text-muted-foreground/70 shrink-0" />
              )}

              {/* Title */}
              <span className="max-w-[120px] sm:max-w-[160px] truncate leading-none">
                {title}
              </span>

              {/* Close Tab Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  closeNote(note.id)
                }}
                title="Cerrar esta pestaña"
                aria-label={`Cerrar nota ${title}`}
                className="rounded p-0.5 text-muted-foreground/60 hover:text-foreground hover:bg-surface-hover transition-colors opacity-70 group-hover:opacity-100 cursor-pointer ml-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )
        })}

        {/* Botón para abrir una nueva nota en pestaña */}
        <button
          type="button"
          onClick={() => createNote()}
          title="Crear nueva nota (Ctrl+N)"
          aria-label="Crear nueva nota"
          className="flex h-6 w-6 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-surface-hover transition-colors shrink-0 cursor-pointer ml-1"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Botones de acción rápida en la barra de pestañas */}
      <div className="flex items-center gap-1 shrink-0 pl-2">
        {openNotes.length > 1 && (
          <button
            type="button"
            onClick={closeAllNotes}
            title="Cerrar todas las pestañas de notas"
            className="flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-muted-foreground hover:text-foreground hover:bg-surface-hover transition-colors cursor-pointer"
          >
            <XCircle className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Cerrar todas</span>
          </button>
        )}

        <button
          type="button"
          onClick={closeActiveNote}
          title="Cerrar nota actual (Esc)"
          aria-label="Cerrar nota actual"
          className="flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-muted-foreground hover:text-foreground hover:bg-surface-hover transition-colors cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Cerrar nota</span>
        </button>
      </div>
    </div>
  )
}
