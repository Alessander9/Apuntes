import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useWorkspaceStore } from '@/stores/workspace.store'
import { FolderItem } from './FolderItem'
import { CreateFolderDialog } from './CreateFolderDialog'

export function FolderList() {
  const { folders, notes, filter, setFilter, createFolder, updateFolder, deleteFolder, reorderFolders } =
    useWorkspaceStore()
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [dragOverFolderIndex, setDragOverFolderIndex] = useState<number | null>(null)

  // Contar notas activas por carpeta
  const getNoteCount = (folderId: string) => {
    return notes.filter((n) => !n.is_deleted && n.folder_id === folderId).length
  }

  const handleDragStartFolder = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData('application/folder-index', String(index))
  }

  const handleDragOverFolder = (e: React.DragEvent, index: number) => {
    if (e.dataTransfer.types.includes('application/folder-index')) {
      e.preventDefault()
      setDragOverFolderIndex(index)
    }
  }

  const handleDropFolder = (e: React.DragEvent, targetIndex: number) => {
    const raw = e.dataTransfer.getData('application/folder-index')
    if (raw !== '') {
      e.preventDefault()
      const sourceIndex = parseInt(raw, 10)
      if (!isNaN(sourceIndex) && sourceIndex !== targetIndex) {
        reorderFolders(sourceIndex, targetIndex)
      }
    }
    setDragOverFolderIndex(null)
  }

  return (
    <div className="mt-4">
      <div className="flex items-center justify-between px-2.5 py-1">
        <span className="text-xs font-semibold tracking-wider text-gray-400 uppercase">
          Carpetas
        </span>
        <button
          onClick={() => setIsCreateOpen(true)}
          title="Nueva carpeta"
          className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="mt-1 space-y-0.5">
        {folders.length === 0 ? (
          <p className="px-2.5 py-1.5 text-xs text-gray-400 italic">No hay carpetas</p>
        ) : (
          folders.map((folder, idx) => {
            const isActive = filter.type === 'folder' && filter.folderId === folder.id
            const isTarget = dragOverFolderIndex === idx
            return (
              <div
                key={folder.id}
                draggable
                onDragStart={(e) => handleDragStartFolder(e, idx)}
                onDragOver={(e) => handleDragOverFolder(e, idx)}
                onDragLeave={() => setDragOverFolderIndex(null)}
                onDrop={(e) => handleDropFolder(e, idx)}
                className={`transition-all rounded-xl ${
                  isTarget ? 'border-t-2 border-blue-500 pt-1' : ''
                }`}
              >
                <FolderItem
                  folder={folder}
                  noteCount={getNoteCount(folder.id)}
                  isActive={isActive}
                  onSelect={() => setFilter({ type: 'folder', folderId: folder.id })}
                  onUpdate={updateFolder}
                  onDelete={deleteFolder}
                />
              </div>
            )
          })
        )}
      </div>

      <CreateFolderDialog
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={async (data) => {
          await createFolder(data)
        }}
        title="Crear Nueva Carpeta"
      />
    </div>
  )
}

