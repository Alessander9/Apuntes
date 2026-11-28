import {
  Star,
  Copy,
  Trash2,
  RotateCcw,
  Download,
  ClipboardCopy,
  FolderX,
  FileText,
  Pin,
  Lock,
  Unlock,
  CheckSquare,
  Palette,
  Share2,
  Users,
  X,
} from 'lucide-react'
import type { Note } from '@/types/note.types'
import {
  formatDate,
  downloadMarkdownFile,
  copyNoteToClipboard,
  extractPlainText,
  extractFirstImage,
  getTaskStats,
} from '@/lib/utils'
import { useWorkspaceStore } from '@/stores/workspace.store'
import { useConfirmStore } from '@/stores/confirm.store'
import { useContextMenuStore, type ContextMenuItem } from '@/stores/contextMenu.store'
import { usePinDialogStore } from '@/stores/pinDialog.store'
import { useShareModalStore } from '@/stores/shareModal.store'
import { FolderIconBadge } from '@/components/folders/folderConstants'

export interface NoteItemProps {
  note: Note
  isActive: boolean
  onSelect: () => void
  variant?: 'list' | 'cards' | 'compact'
  draggable?: boolean
  onDragStart?: (e: React.DragEvent) => void
}

function HighlightText({ text, query }: { text: string; query: string }) {
  const q = query.trim()
  if (!q) return <>{text}</>

  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'))

  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === q.toLowerCase() ? (
          <mark
            key={i}
            className="rounded-xs bg-amber-200/90 dark:bg-amber-500/40 text-gray-900 dark:text-amber-100 px-0.5"
          >
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  )
}

const NOTE_ACCENT_COLORS = [
  { label: 'Sin color', value: null },
  { label: 'Azul', value: '#3b82f6' },
  { label: 'Esmeralda', value: '#10b981' },
  { label: 'Ámbar', value: '#f59e0b' },
  { label: 'Rosa', value: '#ec4899' },
  { label: 'Violeta', value: '#8b5cf6' },
]

export function NoteItem({
  note,
  isActive,
  onSelect,
  variant = 'list',
  draggable = true,
  onDragStart,
}: NoteItemProps) {
  const {
    filter,
    setFilter,
    toggleFavorite,
    togglePin,
    setNoteColor,
    duplicateNote,
    moveToTrash,
    restoreFromTrash,
    deletePermanently,
    moveNoteToFolder,
    folders,
    searchQuery,
    unlockedNoteIds,
    openNoteIds,
    closeNote,
  } = useWorkspaceStore()
  const { confirm } = useConfirmStore()
  const { openContextMenu } = useContextMenuStore()
  const { openPinDialog } = usePinDialogStore()
  const { openShareNote } = useShareModalStore()

  const isLocked = Boolean(note.lock_pin) && !unlockedNoteIds.includes(note.id)
  const snippet = isLocked
    ? '🔒 Nota protegida con PIN'
    : extractPlainText(note.content).trim()
  const firstImage = isLocked ? null : extractFirstImage(note.content)
  const folder = folders.find((f) => f.id === note.folder_id)
  const activeThumbnail = !isLocked ? (note.cover_url || firstImage || folder?.cover_url || null) : null
  const isGif = Boolean(
    activeThumbnail &&
      (activeThumbnail.includes('.gif') ||
        activeThumbnail.includes('giphy.com') ||
        activeThumbnail.includes('image/gif'))
  )
  const taskStats = isLocked ? { total: 0, completed: 0 } : getTaskStats(note.content)
  const isShared = Boolean(note.is_shared || folder?.is_shared)
  const noteTitle = note.title.trim() || 'Sin título'

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    toggleFavorite(note)
  }

  const handlePinClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    togglePin(note)
  }

  const handleCloseClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    closeNote(note.id)
    if (filter.type === 'all') {
      setFilter({ type: 'open' })
    }
  }

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (note.is_deleted) {
      openContextMenu(
        e.clientX,
        e.clientY,
        [
          {
            id: 'open-trash-note',
            label: 'Ver nota',
            Icon: FileText,
            onClick: () => onSelect(),
          },
          {
            id: 'restore-note',
            label: 'Restaurar nota',
            Icon: RotateCcw,
            iconColor: '#2563eb',
            dividerBefore: true,
            onClick: () => restoreFromTrash(note.id),
          },
          {
            id: 'delete-permanent',
            label: 'Eliminar definitivamente',
            Icon: Trash2,
            danger: true,
            dividerBefore: true,
            onClick: async () => {
              const ok = await confirm({
                title: `¿Eliminar definitivamente "${noteTitle}"?`,
                description:
                  'Esta nota y sus imágenes asociadas se eliminarán de forma permanente. Esta acción no se puede deshacer.',
                confirmText: 'Eliminar definitivamente',
                cancelText: 'Cancelar',
                variant: 'danger',
              })
              if (ok) {
                await deletePermanently(note.id)
              }
            },
          },
        ],
        `Papelera: ${noteTitle}`
      )
      return
    }

    const menuItems: ContextMenuItem[] = [
      {
        id: 'open-note',
        label: 'Abrir nota',
        Icon: FileText,
        iconColor: '#3b82f6',
        onClick: () => onSelect(),
      },
      ...(openNoteIds.includes(note.id)
        ? [
            {
              id: 'close-note-tab',
              label: 'Cerrar nota de la columna',
              Icon: X,
              iconColor: '#94a3b8',
              onClick: () => {
                closeNote(note.id)
                if (filter.type === 'all') {
                  setFilter({ type: 'open' })
                }
              },
            },
          ]
        : []),
      {
        id: 'share-note',
        label: 'Compartir nota colaborativa...',
        Icon: Share2,
        iconColor: '#10b981',
        onClick: () => openShareNote(note.id),
      },
      {
        id: 'toggle-pin',
        label: note.is_pinned ? 'Desfijar de arriba' : 'Fijar arriba en la lista',
        Icon: Pin,
        iconColor: '#3b82f6',
        onClick: () => togglePin(note),
      },
      {
        id: 'toggle-fav',
        label: note.is_favorite ? 'Quitar de Favoritos' : 'Añadir a Favoritos',
        Icon: Star,
        iconColor: '#eab308',
        onClick: () => toggleFavorite(note),
      },
      {
        id: 'toggle-lock',
        label: note.lock_pin ? 'Quitar bloqueo PIN' : 'Proteger nota con PIN',
        Icon: note.lock_pin ? Unlock : Lock,
        iconColor: '#f59e0b',
        onClick: () => openPinDialog(note),
      },
      {
        id: 'duplicate-note',
        label: 'Duplicar nota',
        Icon: Copy,
        dividerBefore: true,
        onClick: () => duplicateNote(note),
      },
      {
        id: 'copy-clipboard',
        label: 'Copiar texto al portapapeles',
        Icon: ClipboardCopy,
        onClick: () => copyNoteToClipboard(note.title, note.content),
      },
      {
        id: 'export-md',
        label: 'Exportar como Markdown (.md)',
        Icon: Download,
        onClick: () => downloadMarkdownFile(note.title, note.content),
      },
    ]

    // Colores rápidos de acento
    NOTE_ACCENT_COLORS.forEach((c, idx) => {
      if (c.value !== (note.color || null)) {
        menuItems.push({
          id: `color-${c.label}`,
          label: c.value ? `Color: ${c.label}` : 'Quitar color de nota',
          Icon: Palette,
          iconColor: c.value || '#94a3b8',
          dividerBefore: idx === 0,
          onClick: () => setNoteColor(note.id, c.value),
        })
      }
    })

    if (note.folder_id) {
      menuItems.push({
        id: 'remove-folder',
        label: 'Quitar de carpeta',
        Icon: FolderX,
        dividerBefore: true,
        onClick: () => moveNoteToFolder(note.id, null),
      })
    }

    folders.forEach((f, idx) => {
      if (f.id !== note.folder_id) {
        menuItems.push({
          id: `move-folder-${f.id}`,
          label: `Mover a "${f.name}"`,
          iconId: f.icon || 'folder',
          iconColor: f.color || '#64748b',
          dividerBefore: idx === 0 && !note.folder_id,
          onClick: () => moveNoteToFolder(note.id, f.id),
        })
      }
    })

    menuItems.push({
      id: 'move-trash',
      label: 'Mover a la papelera',
      Icon: Trash2,
      danger: true,
      dividerBefore: true,
      onClick: async () => {
        const ok = await confirm({
          title: `¿Mover "${noteTitle}" a la papelera?`,
          description:
            'La nota se enviará a la papelera. Podrás restaurarla en cualquier momento desde la sección Papelera.',
          confirmText: 'Mover a la papelera',
          cancelText: 'Cancelar',
          variant: 'warning',
        })
        if (ok) {
          await moveToTrash(note.id)
        }
      },
    })

    openContextMenu(e.clientX, e.clientY, menuItems, noteTitle)
  }

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('text/plain', note.id)
    e.dataTransfer.setData('application/json', JSON.stringify({ noteId: note.id }))
    onDragStart?.(e)
  }

  // Vista Compacta (Máxima densidad, 1 sola línea por nota)
  if (variant === 'compact') {
    return (
      <div
        draggable={draggable}
        onDragStart={handleDragStart}
        onClick={onSelect}
        onContextMenu={handleContextMenu}
        className={`group relative flex items-center justify-between gap-2.5 rounded-lg px-2.5 py-1.5 cursor-pointer transition-all border ${
          isActive
            ? 'border-blue-500 bg-blue-50/80 dark:bg-blue-950/40 text-blue-900 dark:text-blue-100 shadow-2xs font-medium'
            : 'border-transparent hover:bg-gray-100/70 dark:hover:bg-slate-800/60 text-gray-700 dark:text-slate-300'
        }`}
        style={note.color ? { borderLeftColor: note.color, borderLeftWidth: '3px' } : undefined}
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {note.is_pinned && (
            <Pin className="h-3 w-3 shrink-0 text-blue-600 dark:text-blue-400 fill-blue-600 rotate-45" />
          )}
          {note.lock_pin && <Lock className="h-3 w-3 shrink-0 text-amber-500" />}
          {folder ? (
            folder.cover_url ? (
              <img src={folder.cover_url} alt="" className="h-3.5 w-3.5 rounded-xs object-cover shrink-0" />
            ) : (
              <FolderIconBadge
                iconId={folder.icon}
                className="h-3.5 w-3.5 shrink-0"
                style={{ color: folder.color || '#64748b' }}
              />
            )
          ) : (
            <div className="h-1.5 w-1.5 rounded-full bg-gray-300 dark:bg-slate-600 shrink-0" />
          )}
          <span className={`text-xs truncate ${note.title ? 'font-medium text-gray-800 dark:text-slate-100' : 'text-gray-400 italic'}`}>
            <HighlightText text={noteTitle} query={searchQuery} />
          </span>
          {(note.tags || []).slice(0, 1).map((t) => (
            <span key={t} className="text-[9px] bg-gray-100 dark:bg-slate-800 text-gray-500 px-1 py-0.2 rounded shrink-0">
              #{t}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-1.5 shrink-0 text-[10px] text-gray-400 dark:text-slate-500">
          <span>{formatDate(note.updated_at)}</span>
          {note.is_favorite && <Star className="h-3 w-3 text-amber-400 fill-amber-400" />}
          {(isActive || openNoteIds.includes(note.id)) && (
            <button
              type="button"
              onClick={handleCloseClick}
              title="Cerrar nota"
              aria-label="Cerrar nota"
              className="p-0.5 rounded text-muted-foreground hover:text-foreground hover:bg-surface-hover transition-colors cursor-pointer"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>
    )
  }

  // Vista Tarjetas / Galería (Masonry Grid con portada/GIF superior)
  if (variant === 'cards') {
    return (
      <div
        draggable={draggable}
        onDragStart={handleDragStart}
        onClick={onSelect}
        onContextMenu={handleContextMenu}
        className={`group relative flex flex-col justify-between rounded-2xl border transition-all cursor-pointer overflow-hidden ${
          isActive
            ? 'border-blue-500 ring-2 ring-blue-500/20 bg-white dark:bg-slate-800 shadow-md'
            : 'border-gray-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-gray-300 dark:hover:border-slate-700 hover:shadow-md'
        }`}
        style={note.color ? { borderTopColor: note.color, borderTopWidth: '4px' } : undefined}
      >
        {activeThumbnail && (
          <div className="relative h-28 w-full overflow-hidden bg-gray-100 dark:bg-slate-800 shrink-0">
            <img
              src={activeThumbnail}
              alt=""
              className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
            {isGif && (
              <span className="absolute bottom-1.5 right-1.5 rounded bg-black/60 backdrop-blur-xs px-1.5 py-0.5 text-[8px] font-black uppercase tracking-wider text-white">
                GIF
              </span>
            )}
            {!note.is_deleted && (
              <div className="absolute top-1.5 right-1.5 flex items-center gap-1">
                {(isActive || openNoteIds.includes(note.id)) && (
                  <button
                    type="button"
                    onClick={handleCloseClick}
                    title="Cerrar nota"
                    aria-label="Cerrar nota"
                    className="rounded-full p-1 bg-black/50 backdrop-blur-xs text-white/90 hover:text-white hover:bg-black/80 transition-colors cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleFavoriteClick}
                  className="rounded-full p-1 bg-black/40 backdrop-blur-xs hover:scale-110 transition-transform cursor-pointer"
                >
                  <Star className={`h-3.5 w-3.5 ${note.is_favorite ? 'fill-amber-400 text-amber-400' : 'text-white/80'}`} />
                </button>
              </div>
            )}
          </div>
        )}

        <div className="p-3 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-1.5 mb-1">
              <div className="flex items-center gap-1.5 truncate">
                {note.is_pinned && <Pin className="h-3 w-3 text-blue-600 dark:text-blue-400 fill-blue-600 rotate-45 shrink-0" />}
                {note.lock_pin && <Lock className="h-3 w-3 text-amber-500 shrink-0" />}
                <h3 className={`text-xs font-bold truncate ${note.title ? 'text-gray-900 dark:text-slate-100' : 'text-gray-400 italic'}`}>
                  <HighlightText text={noteTitle} query={searchQuery} />
                </h3>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {(isActive || openNoteIds.includes(note.id)) && (
                  <button
                    type="button"
                    onClick={handleCloseClick}
                    title="Cerrar nota"
                    aria-label="Cerrar nota"
                    className="p-0.5 rounded text-gray-400 dark:text-slate-500 hover:text-gray-700 dark:hover:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
                {!activeThumbnail && !note.is_deleted && (
                  <button type="button" onClick={handleFavoriteClick} className="p-0.5 cursor-pointer">
                    <Star className={`h-3.5 w-3.5 ${note.is_favorite ? 'fill-amber-500 text-amber-500' : 'text-gray-300 dark:text-slate-600'}`} />
                  </button>
                )}
              </div>
            </div>

            <p className="text-[11px] text-gray-500 dark:text-slate-400 line-clamp-2 leading-relaxed mb-2">
              {snippet ? <HighlightText text={snippet} query={isLocked ? '' : searchQuery} /> : 'Nota vacía...'}
            </p>
          </div>

          <div>
            {(note.tags || []).length > 0 && (
              <div className="flex flex-wrap gap-1 mb-2">
                {(note.tags || []).slice(0, 2).map((t) => (
                  <span key={t} className="text-[9px] rounded bg-gray-100 dark:bg-slate-800 text-gray-500 px-1 py-0.2">
                    #{t}
                  </span>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between pt-1 border-t border-gray-100 dark:border-slate-800 text-[10px] text-gray-400 dark:text-slate-500">
              <span>{formatDate(note.updated_at)}</span>
              {folder && (
                <span className="truncate max-w-[80px] font-medium" style={{ color: folder.color || undefined }}>
                  {folder.name}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      draggable={draggable}
      onDragStart={handleDragStart}
      onClick={onSelect}
      onContextMenu={handleContextMenu}
      style={note.color ? { borderLeftColor: note.color, borderLeftWidth: '3.5px' } : undefined}
      className={`group relative flex items-start gap-2.5 rounded-xl p-3 cursor-pointer border transition-all ${
        isActive
          ? 'bg-blue-50/70 dark:bg-blue-950/50 border-blue-200/80 dark:border-blue-800/70 shadow-sm'
          : 'bg-white dark:bg-slate-800/70 border-transparent hover:bg-gray-50/90 dark:hover:bg-slate-800 hover:border-gray-200/60 dark:hover:border-slate-700'
      }`}
    >
      {/* Contenido textual y metadatos a la izquierda */}
      <div className="min-w-0 flex-1 flex flex-col gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            {note.is_pinned && !note.is_deleted && (
              <Pin className="h-3 w-3 shrink-0 text-blue-600 dark:text-blue-400 fill-blue-600 dark:fill-blue-400 rotate-45" />
            )}
            {isShared && !note.is_deleted && (
              <span title="Compartida para trabajo colaborativo" className="shrink-0">
                <Users className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
              </span>
            )}
            {note.lock_pin && (
              <Lock className="h-3 w-3 shrink-0 text-amber-500" />
            )}
            <h3
              className={`text-sm font-semibold truncate ${
                note.title
                  ? 'text-gray-900 dark:text-slate-100'
                  : 'text-gray-400 dark:text-slate-500 italic'
              }`}
            >
              <HighlightText text={noteTitle} query={searchQuery} />
            </h3>
          </div>

          {/* Acciones rápidas (Cerrar nota, Fijar y Favorito) */}
          <div className="flex items-center gap-0.5 shrink-0">
            {(isActive || openNoteIds.includes(note.id)) && (
              <button
                type="button"
                onClick={handleCloseClick}
                title="Cerrar nota (deseleccionar)"
                aria-label="Cerrar nota"
                className={`p-0.5 rounded transition-all cursor-pointer ${
                  isActive
                    ? 'text-blue-600 dark:text-blue-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40'
                    : 'text-gray-400 hover:text-red-600 dark:hover:text-red-400 opacity-100 md:opacity-0 md:group-hover:opacity-100'
                }`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            {!note.is_deleted && !activeThumbnail && (
              <>
                <button
                  type="button"
                  onClick={handlePinClick}
                  title={note.is_pinned ? 'Desfijar nota' : 'Fijar arriba'}
                  className={`p-0.5 rounded hover:scale-110 transition-all cursor-pointer ${
                    note.is_pinned
                      ? 'text-blue-600 dark:text-blue-400'
                      : 'text-gray-300 dark:text-slate-600 opacity-100 md:opacity-0 md:group-hover:opacity-100 hover:text-gray-500 dark:hover:text-slate-400'
                  }`}
                >
                  <Pin className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleFavoriteClick}
                  title={note.is_favorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}
                  className={`p-0.5 rounded hover:scale-110 transition-all cursor-pointer ${
                    note.is_favorite
                      ? 'text-amber-500 fill-amber-500'
                      : 'text-gray-300 dark:text-slate-600 opacity-100 md:opacity-0 md:group-hover:opacity-100 hover:text-gray-500 dark:hover:text-slate-400'
                  }`}
                >
                  <Star className={`h-3.5 w-3.5 ${note.is_favorite ? 'fill-amber-500' : ''}`} />
                </button>
              </>
            )}
          </div>
        </div>

        <p
          className={`text-xs line-clamp-2 leading-relaxed ${
            isLocked
              ? 'text-amber-600/80 dark:text-amber-400/80 italic font-medium'
              : 'text-gray-500 dark:text-slate-400'
          }`}
        >
          {snippet ? (
            <HighlightText text={snippet} query={isLocked ? '' : searchQuery} />
          ) : (
            'Nota vacía...'
          )}
        </p>

        {/* Etiquetas (#tags) y progreso de tareas */}
        {((note.tags && note.tags.length > 0) || taskStats.total > 0) && !isLocked && (
          <div className="flex flex-wrap items-center gap-1 pt-0.5">
            {taskStats.total > 0 && (
              <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 dark:bg-blue-950/60 px-1.5 py-0.5 text-[10px] font-medium text-blue-600 dark:text-blue-400">
                <CheckSquare className="h-2.5 w-2.5" />
                {taskStats.completed}/{taskStats.total}
              </span>
            )}
            {(note.tags || []).slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-gray-100 dark:bg-slate-700/70 px-1.5 py-0.5 text-[10px] font-medium text-gray-600 dark:text-slate-300"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="mt-0.5 flex items-center justify-between text-[11px] text-gray-400 dark:text-slate-500">
          <span>{formatDate(note.updated_at)}</span>

          {folder && (
            <span className="flex items-center gap-1.5 rounded-md bg-gray-100 dark:bg-slate-700/80 px-1.5 py-0.5 text-[10px] text-gray-600 dark:text-slate-300 truncate max-w-[125px]">
              {folder.cover_url ? (
                <img src={folder.cover_url} alt="" className="h-3 w-3 rounded-xs object-cover shrink-0" />
              ) : (
                <FolderIconBadge
                  iconId={folder.icon}
                  className="h-2.5 w-2.5 shrink-0"
                  style={{ color: folder.color || '#64748b' }}
                />
              )}
              <span className="truncate">{folder.name}</span>
            </span>
          )}
        </div>
      </div>

      {/* Miniatura del GIF o imagen AL LADO (en el lateral derecho de la tarjeta) */}
      {activeThumbnail && (
        <div className="relative shrink-0 self-center">
          <div className="h-16 w-16 sm:h-[68px] sm:w-[68px] overflow-hidden rounded-xl border border-gray-200/80 dark:border-slate-700 bg-gray-100 dark:bg-slate-900 shadow-xs">
            <img
              src={activeThumbnail}
              alt=""
              className="h-full w-full object-cover"
              loading="lazy"
            />
            {isGif && (
              <span className="absolute bottom-1 right-1 rounded bg-black/60 backdrop-blur-xs px-1 py-0.2 text-[8px] font-black uppercase tracking-wider text-white">
                GIF
              </span>
            )}
          </div>

          {/* Botones de acción cuando hay imagen a la derecha */}
          <div className="absolute top-1 right-1 flex items-center gap-0.5">
            {(isActive || openNoteIds.includes(note.id)) && (
              <button
                type="button"
                onClick={handleCloseClick}
                title="Cerrar nota"
                aria-label="Cerrar nota"
                className="rounded-full p-0.5 bg-black/60 backdrop-blur-xs text-white/90 hover:text-white hover:bg-red-600 transition-colors cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            )}
            {!note.is_deleted && (
              <button
                type="button"
                onClick={handleFavoriteClick}
                title={note.is_favorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}
                className="rounded-full p-0.5 bg-black/40 backdrop-blur-xs hover:scale-110 transition-transform cursor-pointer"
              >
                <Star className={`h-3 w-3 ${note.is_favorite ? 'fill-amber-400 text-amber-400' : 'text-white/80'}`} />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
