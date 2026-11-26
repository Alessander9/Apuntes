import { useState } from 'react'
import type { Note } from '@/types/note.types'
import type { Folder } from '@/types/folder.types'
import { NoteItem } from './NoteItem'
import { FolderIconBadge } from '@/components/folders/folderConstants'
import {
  Folder as FolderIcon,
  Plus,
  CheckCircle2,
  Clock,
  ListTodo,
  Star,
  Layers,
} from 'lucide-react'
import { getTaskStats } from '@/lib/utils'
import { useWorkspaceStore } from '@/stores/workspace.store'

interface NotesKanbanBoardProps {
  notes: Note[]
  folders: Folder[]
  activeNoteId: string | null
  onSelectNote: (id: string) => void
}

type GroupByMode = 'folders' | 'status'

export function NotesKanbanBoard({
  notes,
  folders,
  activeNoteId,
  onSelectNote,
}: NotesKanbanBoardProps) {
  const [groupBy, setGroupBy] = useState<GroupByMode>('folders')
  const { moveNoteToFolder, createNote, setFilter } = useWorkspaceStore()
  const [draggedNoteId, setDraggedNoteId] = useState<string | null>(null)
  const [dragOverColumnId, setDragOverColumnId] = useState<string | null>(null)

  // Drag handlers
  const handleDragStart = (e: React.DragEvent, noteId: string) => {
    e.dataTransfer.setData('text/plain', noteId)
    setDraggedNoteId(noteId)
  }

  const handleDragOver = (e: React.DragEvent, columnId: string) => {
    e.preventDefault()
    setDragOverColumnId(columnId)
  }

  const handleDragLeave = () => {
    setDragOverColumnId(null)
  }

  const handleDropOnFolder = async (e: React.DragEvent, folderId: string | null) => {
    e.preventDefault()
    setDragOverColumnId(null)
    const noteId = e.dataTransfer.getData('text/plain') || draggedNoteId
    if (noteId) {
      await moveNoteToFolder(noteId, folderId)
    }
    setDraggedNoteId(null)
  }

  // Definición de columnas según agrupación
  const columns =
    groupBy === 'folders'
      ? [
          {
            id: 'unfiled',
            title: 'Sin carpeta',
            icon: FolderIcon,
            color: '#64748b',
            cover_url: null,
            notes: notes.filter((n) => !n.folder_id),
            folderId: null,
          },
          ...folders.map((f) => ({
            id: f.id,
            title: f.name,
            icon: f.icon || 'folder',
            color: f.color || '#3b82f6',
            cover_url: f.cover_url,
            notes: notes.filter((n) => n.folder_id === f.id),
            folderId: f.id,
          })),
        ]
      : [
          {
            id: 'favorites',
            title: '⭐ Favoritas',
            icon: Star,
            color: '#eab308',
            cover_url: null,
            notes: notes.filter((n) => n.is_favorite),
            folderId: undefined,
          },
          {
            id: 'in-progress',
            title: '⏳ Con tareas pendientes',
            icon: Clock,
            color: '#3b82f6',
            cover_url: null,
            notes: notes.filter((n) => {
              const stats = getTaskStats(n.content)
              return stats.total > 0 && stats.completed < stats.total
            }),
            folderId: undefined,
          },
          {
            id: 'completed',
            title: '✅ Tareas completadas',
            icon: CheckCircle2,
            color: '#10b981',
            cover_url: null,
            notes: notes.filter((n) => {
              const stats = getTaskStats(n.content)
              return stats.total > 0 && stats.completed === stats.total
            }),
            folderId: undefined,
          },
          {
            id: 'notes-only',
            title: '📋 Notas e Ideas',
            icon: ListTodo,
            color: '#8b5cf6',
            cover_url: null,
            notes: notes.filter((n) => {
              const stats = getTaskStats(n.content)
              return stats.total === 0 && !n.is_favorite
            }),
            folderId: undefined,
          },
        ]

  return (
    <div className="flex flex-col h-full w-full bg-gray-50/50 dark:bg-slate-900/60 p-4 overflow-hidden">
      {/* Cabecera del Tablero Kanban */}
      <div className="flex items-center justify-between pb-3 border-b border-gray-200/80 dark:border-slate-800 mb-4">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          <h2 className="text-sm font-bold text-gray-800 dark:text-slate-100">
            Tablero Kanban de Notas
          </h2>
          <span className="text-xs text-gray-400 dark:text-slate-500">
            ({notes.length} notas)
          </span>
        </div>

        {/* Selector de modo de agrupación */}
        <div className="flex items-center rounded-xl bg-gray-100 dark:bg-slate-800 p-1 text-xs">
          <button
            type="button"
            onClick={() => setGroupBy('folders')}
            className={`rounded-lg px-2.5 py-1 font-medium transition-colors ${
              groupBy === 'folders'
                ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-2xs font-semibold'
                : 'text-gray-500 hover:text-gray-800 dark:hover:text-slate-200'
            }`}
          >
            Por Carpetas
          </button>
          <button
            type="button"
            onClick={() => setGroupBy('status')}
            className={`rounded-lg px-2.5 py-1 font-medium transition-colors ${
              groupBy === 'status'
                ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-2xs font-semibold'
                : 'text-gray-500 hover:text-gray-800 dark:hover:text-slate-200'
            }`}
          >
            Por Estado / Tareas
          </button>
        </div>
      </div>

      {/* Columnas del Tablero con scroll horizontal */}
      <div className="flex-1 flex gap-4 overflow-x-auto pb-4 items-start select-none">
        {columns.map((col) => {
          const isOver = dragOverColumnId === col.id
          return (
            <div
              key={col.id}
              onDragOver={(e) => handleDragOver(e, col.id)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDropOnFolder(e, col.folderId ?? null)}
              className={`w-72 shrink-0 flex flex-col max-h-full rounded-2xl border transition-colors ${
                isOver
                  ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/40 ring-2 ring-blue-500/20'
                  : 'border-gray-200/80 dark:border-slate-800 bg-white/70 dark:bg-slate-800/40'
              }`}
            >
              {/* Header de la Columna */}
              <div className="flex items-center justify-between p-3 border-b border-gray-100 dark:border-slate-800">
                <div className="flex items-center gap-2 truncate">
                  {col.cover_url ? (
                    <img
                      src={col.cover_url}
                      alt=""
                      className="h-4 w-4 rounded-xs object-cover shrink-0"
                    />
                  ) : typeof col.icon === 'string' ? (
                    <FolderIconBadge
                      iconId={col.icon}
                      className="h-4 w-4 shrink-0"
                      style={{ color: col.color }}
                    />
                  ) : (
                    <col.icon
                      className="h-4 w-4 shrink-0"
                      style={{ color: col.color }}
                    />
                  )}
                  <span className="text-xs font-bold text-gray-800 dark:text-slate-200 truncate">
                    {col.title}
                  </span>
                  <span className="text-[10px] font-semibold bg-gray-100 dark:bg-slate-700 px-1.5 py-0.2 rounded-full text-gray-500 dark:text-slate-400">
                    {col.notes.length}
                  </span>
                </div>

                {col.folderId !== undefined && (
                  <button
                    type="button"
                    onClick={async () => {
                      if (col.folderId) {
                        setFilter({ type: 'folder', folderId: col.folderId })
                      }
                      await createNote(col.folderId || undefined)
                    }}
                    title="Nueva nota en esta columna"
                    className="p-1 rounded-md text-gray-400 hover:text-gray-700 dark:hover:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Lista de Tarjetas en la Columna */}
              <div className="flex-1 overflow-y-auto p-2.5 space-y-2.5 min-h-[120px]">
                {col.notes.length === 0 ? (
                  <div className="flex items-center justify-center h-24 border border-dashed border-gray-200 dark:border-slate-700 rounded-xl text-[11px] text-gray-400 italic">
                    Arrastra notas aquí
                  </div>
                ) : (
                  col.notes.map((note) => (
                    <div
                      key={note.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, note.id)}
                    >
                      <NoteItem
                        note={note}
                        isActive={note.id === activeNoteId}
                        onSelect={() => onSelectNote(note.id)}
                        variant="cards"
                      />
                    </div>
                  ))
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
