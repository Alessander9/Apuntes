import type { StateCreator } from 'zustand'
import { foldersService } from '@/services/folders.service'
import type { Folder, CreateFolderInput, UpdateFolderInput } from '@/types/folder.types'
import type { WorkspaceState } from '@/stores/workspace.store'

export interface FoldersSlice {
  folders: Folder[]
  reorderFolders: (startIndex: number, endIndex: number) => void
  createFolder: (input: string | CreateFolderInput) => Promise<Folder>
  updateFolder: (id: string, input: string | UpdateFolderInput) => Promise<Folder>
  deleteFolder: (id: string) => Promise<void>
}

export const createFoldersSlice: StateCreator<
  WorkspaceState,
  [],
  [],
  FoldersSlice
> = (set, get) => ({
  folders: [],

  reorderFolders: (startIndex, endIndex) => {
    const list = [...get().folders]
    const [moved] = list.splice(startIndex, 1)
    if (moved) {
      list.splice(endIndex, 0, moved)
      set({ folders: list })
    }
  },

  createFolder: async (input) => {
    const newFolder = await foldersService.createFolder(input)
    set((state) => ({
      folders: [...state.folders, newFolder].sort((a, b) => a.name.localeCompare(b.name)),
    }))
    return newFolder
  },

  updateFolder: async (id, input) => {
    const updated = await foldersService.updateFolder(id, input)
    set((state) => ({
      folders: state.folders.map((f) => (f.id === id ? updated : f)),
    }))
    return updated
  },

  deleteFolder: async (id) => {
    await foldersService.deleteFolder(id)
    set((state) => {
      const updatedNotes = state.notes.map((n) =>
        n.folder_id === id ? { ...n, folder_id: null } : n
      )
      const remainingFolders = state.folders.filter((f) => f.id !== id)
      const newFilter =
        state.filter.type === 'folder' && state.filter.folderId === id
          ? { type: 'all' as const }
          : state.filter

      return {
        folders: remainingFolders,
        notes: updatedNotes,
        filter: newFilter,
      }
    })
  },
})
