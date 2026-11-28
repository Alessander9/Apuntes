import { create } from 'zustand'
import { foldersService } from '@/services/folders.service'
import { notesService } from '@/services/notes.service'
import { collaborationService } from '@/services/collaboration.service'
import { useAuthStore } from '@/stores/auth.store'
import { createSessionSlice, type SessionSlice } from './slices/session.slice'
import { createFoldersSlice, type FoldersSlice } from './slices/folders.slice'
import { createPresenceSlice, type PresenceSlice } from './slices/presence.slice'
import { createNotesSlice, type NotesSlice } from './slices/notes.slice'

export type SyncStatus = 'idle' | 'saving' | 'saved' | 'error'
export type MobileView = 'sidebar' | 'list' | 'editor'

export interface WorkspaceState
  extends SessionSlice,
    FoldersSlice,
    PresenceSlice,
    NotesSlice {
  fetchInitialData: () => Promise<void>
}

export const useWorkspaceStore = create<WorkspaceState>((...a) => ({
  ...createSessionSlice(...a),
  ...createFoldersSlice(...a),
  ...createPresenceSlice(...a),
  ...createNotesSlice(...a),

  fetchInitialData: async () => {
    const [set, get] = [a[0], a[1]]
    set({ isLoading: true, errorMessage: null })
    try {
      // 1. Verificar si hay un enlace colaborativo en la URL (?collab=...)
      if (typeof window !== 'undefined' && window.location.search.includes('collab=')) {
        collaborationService.importFromShareInput(window.location.href)
        const cleanUrl = window.location.pathname
        window.history.replaceState({}, '', cleanUrl)
      }

      const [folders, notes] = await Promise.all([
        foldersService.getFolders(),
        notesService.getNotes(),
      ])
      set({ folders, notes })

      // Si no hay nota activa y hay notas no borradas, seleccionar la primera
      const currentActiveId = get().activeNoteId
      if (!currentActiveId && notes.length > 0) {
        const firstActive = notes.find((n) => !n.is_deleted)
        if (firstActive) {
          set({ activeNoteId: firstActive.id, openNoteIds: [firstActive.id] })
        }
      }

      // 2. Inicializar sincronización colaborativa en tiempo real
      const userEmail = useAuthStore.getState().user?.email || 'alessander@apuntes.app'
      collaborationService.initRealtime({
        userEmail,
        onNoteSync: (remoteNote) => {
          set((state) => {
            const exists = state.notes.some((n) => n.id === remoteNote.id)
            if (exists) {
              return {
                notes: state.notes.map((n) =>
                  n.id === remoteNote.id ? { ...n, ...remoteNote } : n
                ),
              }
            }
            return { notes: [remoteNote, ...state.notes] }
          })
        },
        onFolderSync: (remoteFolder, remoteNotes) => {
          set((state) => {
            const folderExists = state.folders.some((f) => f.id === remoteFolder.id)
            const nextFolders = folderExists
              ? state.folders.map((f) => (f.id === remoteFolder.id ? { ...f, ...remoteFolder } : f))
              : [...state.folders, remoteFolder]

            const noteMap = new Map(state.notes.map((n) => [n.id, n]))
            remoteNotes.forEach((rn) => {
              noteMap.set(rn.id, { ...(noteMap.get(rn.id) || {}), ...rn })
            })

            return {
              folders: nextFolders,
              notes: Array.from(noteMap.values()),
            }
          })
        },
        onPeersChange: (onlinePeers) => set({ onlinePeers }),
      })
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al cargar los datos'
      set({ errorMessage: msg })
    } finally {
      set({ isLoading: false })
    }
  },
}))
