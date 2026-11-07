import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useWorkspaceStore } from '@/stores/workspace.store'
import { FolderItem } from './FolderItem'
import { CreateFolderDialog } from './CreateFolderDialog'

export function FolderList() {
  const { folders, notes, filter, setFilter, createFolder, updateFolder, deleteFolder } =
    useWorkspaceStore()
  const [isCreateOpen, setIsCreateOpen] = useState(false)

  // Contar notas activas por carpeta
  const getNoteCount = (folderId: string) => {
    return notes.filter((n) => !n.is_deleted && n.folder_id === folderId).length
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
          folders.map((folder) => {
            const isActive = filter.type === 'folder' && filter.folderId === folder.id
            return (
              <FolderItem
                key={folder.id}
                folder={folder}
                noteCount={getNoteCount(folder.id)}
                isActive={isActive}
                onSelect={() => setFilter({ type: 'folder', folderId: folder.id })}
                onUpdate={updateFolder}
                onDelete={deleteFolder}
              />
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

