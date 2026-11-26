import type { StateCreator } from 'zustand'
import { foldersService } from '@/services/folders.service'
import { notesService } from '@/services/notes.service'
import { collaborationService, type OnlinePeer } from '@/services/collaboration.service'
import type { ShareConfig } from '@/types/folder.types'
import type { WorkspaceState } from '@/stores/workspace.store'

export interface PresenceSlice {
  onlinePeers: OnlinePeer[]
  shareFolder: (folderId: string, updates: ShareConfig) => Promise<void>
  shareNote: (noteId: string, updates: ShareConfig) => Promise<void>
  importSharedPackage: (
    rawInput: string
  ) => Promise<{ type: 'folder' | 'note'; name: string } | null>
}

export const createPresenceSlice: StateCreator<
  WorkspaceState,
  [],
  [],
  PresenceSlice
> = (set, get) => ({
  onlinePeers: [],

  shareFolder: async (folderId, updates) => {
    const updatedFolder = await foldersService.updateFolder(folderId, {
      is_shared: updates.is_shared,
      shared_role: updates.shared_role,
      collaborators: updates.collaborators,
    })

    const folderNotes = get().notes.filter((n) => !n.is_deleted && n.folder_id === folderId)
    for (const note of folderNotes) {
      await notesService.updateNote(note.id, {
        is_shared: updates.is_shared,
        shared_role: updates.shared_role,
        collaborators: updates.collaborators,
      })
    }

    set((state) => ({
      folders: state.folders.map((f) => (f.id === folderId ? { ...f, ...updatedFolder } : f)),
      notes: state.notes.map((n) =>
        n.folder_id === folderId
          ? {
              ...n,
              is_shared: updates.is_shared,
              shared_role: updates.shared_role,
              collaborators: updates.collaborators,
            }
          : n
      ),
    }))

    if (updates.is_shared) {
      const updatedNotes = get().notes.filter((n) => !n.is_deleted && n.folder_id === folderId)
      collaborationService.broadcastFolderSync(updatedFolder, updatedNotes)
    }
  },

  shareNote: async (noteId, updates) => {
    const updatedNote = await notesService.updateNote(noteId, {
      is_shared: updates.is_shared,
      shared_role: updates.shared_role,
      collaborators: updates.collaborators,
    })

    set((state) => ({
      notes: state.notes.map((n) => (n.id === noteId ? { ...n, ...updatedNote } : n)),
    }))

    if (updates.is_shared) {
      const fullNote = get().notes.find((n) => n.id === noteId)
      if (fullNote) collaborationService.broadcastNoteSync(fullNote)
    }
  },

  importSharedPackage: async (rawInput) => {
    const parsed = collaborationService.importFromShareInput(rawInput)
    if (!parsed) return null

    const [folders, notes] = await Promise.all([
      foldersService.getFolders(),
      notesService.getNotes(),
    ])

    set({ folders, notes })

    if (parsed.type === 'folder' && parsed.folder) {
      set({
        filter: { type: 'folder', folderId: parsed.folder.id },
        activeNoteId: parsed.notes[0]?.id || get().activeNoteId,
      })
      return { type: 'folder', name: parsed.folder.name }
    } else if (parsed.notes[0]) {
      set({
        filter: { type: 'shared' },
        activeNoteId: parsed.notes[0].id,
      })
      return { type: 'note', name: parsed.notes[0].title || 'Nota compartida' }
    }
    return null
  },
})
