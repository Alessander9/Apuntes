import { useState } from 'react'
import { MoreVertical, Edit2, Trash2, Plus, FolderOpen, Users, Share2, Sparkles, X } from 'lucide-react'
import type { Folder, UpdateFolderInput } from '@/types/folder.types'
import { CreateFolderDialog } from './CreateFolderDialog'
import { FolderIconBadge } from './folderConstants'
import { GiphyPickerModal } from '@/components/editor/GiphyPickerModal'
import { useConfirmStore } from '@/stores/confirm.store'
import { useContextMenuStore } from '@/stores/contextMenu.store'
import { useWorkspaceStore } from '@/stores/workspace.store'
import { useShareModalStore } from '@/stores/shareModal.store'

interface FolderItemProps {
  folder: Folder
  noteCount: number
  isActive: boolean
  onSelect: () => void
  onUpdate: (id: string, input: string | UpdateFolderInput) => Promise<any>
  onDelete: (id: string) => Promise<any>
}

export function FolderItem({
  folder,
  noteCount,
  isActive,
  onSelect,
  onUpdate,
  onDelete,
}: FolderItemProps) {
  const [showMenu, setShowMenu] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isGiphyModalOpen, setIsGiphyModalOpen] = useState(false)
  const [isDragOver, setIsDragOver] = useState(false)
  const { confirm } = useConfirmStore()
  const { openContextMenu } = useContextMenuStore()
  const { createNote, setFilter, moveNoteToFolder } = useWorkspaceStore()
  const { openShareFolder } = useShareModalStore()

  const folderColor = folder.color || '#64748b'

  const triggerDeleteConfirm = async () => {
    setShowMenu(false)
    const confirmed = await confirm({
      title: `¿Eliminar la carpeta "${folder.name}"?`,
      description:
        'Las notas que están dentro de esta carpeta no se borrarán; pasarán a estar disponibles en "Todas las notas" sin carpeta asignada.',
      confirmText: 'Eliminar carpeta',
      cancelText: 'Cancelar',
      variant: 'danger',
    })
    if (confirmed) {
      await onDelete(folder.id)
    }
  }

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation()
    await triggerDeleteConfirm()
  }

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation()
    setShowMenu(false)
    setIsEditDialogOpen(true)
  }

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    openContextMenu(
      e.clientX,
      e.clientY,
      [
        {
          id: 'open-folder',
          label: 'Abrir carpeta',
          Icon: FolderOpen,
          iconColor: folderColor,
          badge: `${noteCount}`,
          onClick: () => onSelect(),
        },
        {
          id: 'new-note-in-folder',
          label: 'Nueva nota aquí',
          Icon: Plus,
          iconColor: '#2563eb',
          onClick: async () => {
            setFilter({ type: 'folder', folderId: folder.id })
            await createNote(folder.id)
          },
        },
        {
          id: 'share-folder',
          label: 'Compartir carpeta y notas...',
          Icon: Share2,
          iconColor: '#10b981',
          dividerBefore: true,
          onClick: () => openShareFolder(folder.id),
        },
        {
          id: 'set-folder-gif',
          label: folder.cover_url ? 'Cambiar imagen/GIF del proyecto' : 'Asignar imagen/GIF al proyecto',
          Icon: Sparkles,
          iconColor: '#ec4899',
          onClick: () => setIsGiphyModalOpen(true),
        },
        ...(folder.cover_url
          ? [
              {
                id: 'remove-folder-gif',
                label: 'Quitar imagen del proyecto',
                Icon: X,
                onClick: () => onUpdate(folder.id, { cover_url: null }),
              },
            ]
          : []),
        {
          id: 'edit-folder',
          label: 'Editar nombre, icono y color',
          Icon: Edit2,
          onClick: () => setIsEditDialogOpen(true),
        },
        {
          id: 'delete-folder',
          label: 'Eliminar carpeta',
          Icon: Trash2,
          danger: true,
          dividerBefore: true,
          onClick: () => triggerDeleteConfirm(),
        },
      ],
      `Carpeta: ${folder.name}`
    )
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    if (!isDragOver) setIsDragOver(true)
  }

  const handleDragLeave = () => {
    setIsDragOver(false)
  }

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    const noteId = e.dataTransfer.getData('text/plain')
    if (noteId) {
      await moveNoteToFolder(noteId, folder.id)
    }
  }

  return (
    <>
      <div
        onClick={onSelect}
        onContextMenu={handleContextMenu}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`group relative flex items-center justify-between rounded-xl px-2.5 py-1.5 text-sm font-medium cursor-pointer transition-all ${
          isDragOver
            ? 'ring-2 ring-blue-500 bg-blue-100/70 dark:bg-blue-900/50 scale-[1.02] shadow-sm'
            : isActive
            ? 'bg-blue-50/90 dark:bg-blue-950/60 text-blue-900 dark:text-blue-200 font-semibold shadow-xs'
            : 'text-gray-600 dark:text-slate-300 hover:bg-gray-100/80 dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-white'
        }`}
      >
        <div className="flex items-center gap-2.5 truncate">
          {folder.cover_url ? (
            <div className="h-5 w-5 shrink-0 overflow-hidden rounded-md border border-gray-200/80 dark:border-slate-700 bg-gray-100 dark:bg-slate-800 shadow-xs">
              <img
                src={folder.cover_url}
                alt=""
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <div
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md transition-transform group-hover:scale-110"
              style={{
                backgroundColor: `${folderColor}20`,
                color: folderColor,
              }}
            >
              <FolderIconBadge iconId={folder.icon} className="h-3.5 w-3.5" />
            </div>
          )}
          <span className="truncate">{folder.name}</span>
          {folder.is_shared && (
            <span title="Carpeta compartida en equipo" className="shrink-0">
              <Users className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <span className="text-xs text-gray-400 dark:text-slate-500 font-normal px-1">
            {noteCount}
          </span>

          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation()
                setShowMenu(!showMenu)
              }}
              className="opacity-100 md:opacity-0 md:group-hover:opacity-100 rounded p-1 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-500 dark:text-slate-400 transition-opacity"
              title="Opciones de carpeta (o clic derecho)"
            >
              <MoreVertical className="h-3.5 w-3.5" />
            </button>

            {showMenu && (
              <>
                <div
                  className="fixed inset-0 z-20"
                  onClick={(e) => {
                    e.stopPropagation()
                    setShowMenu(false)
                  }}
                />
                <div className="absolute right-0 z-30 mt-1 w-40 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 py-1 shadow-xl text-xs animate-in fade-in zoom-in-95 duration-100">
                  <button
                    onClick={async (e) => {
                      e.stopPropagation()
                      setShowMenu(false)
                      setFilter({ type: 'folder', folderId: folder.id })
                      await createNote(folder.id)
                    }}
                    className="flex w-full items-center gap-2 px-3 py-1.5 text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Nueva nota aquí</span>
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      setShowMenu(false)
                      openShareFolder(folder.id)
                    }}
                    className="flex w-full items-center gap-2 px-3 py-1.5 text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
                  >
                    <Share2 className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Compartir carpeta</span>
                  </button>
                  <button
                    onClick={handleEdit}
                    className="flex w-full items-center gap-2 px-3 py-1.5 text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
                  >
                    <Edit2 className="h-3.5 w-3.5 text-blue-600" />
                    <span>Editar carpeta</span>
                  </button>
                  <button
                    onClick={handleDelete}
                    className="flex w-full items-center gap-2 px-3 py-1.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Eliminar</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <CreateFolderDialog
        isOpen={isEditDialogOpen}
        onClose={() => setIsEditDialogOpen(false)}
        onSubmit={async (data) => {
          await onUpdate(folder.id, data)
        }}
        initialName={folder.name}
        initialIcon={folder.icon || 'folder'}
        initialColor={folder.color || '#3b82f6'}
        initialCoverUrl={folder.cover_url || null}
        title="Editar Carpeta"
      />

      <GiphyPickerModal
        isOpen={isGiphyModalOpen}
        onClose={() => setIsGiphyModalOpen(false)}
        onSelectGif={async (item) => {
          await onUpdate(folder.id, { cover_url: item.originalUrl || item.previewUrl })
        }}
      />
    </>
  )
}
