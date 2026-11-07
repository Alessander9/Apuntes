import { create } from 'zustand'

export type ShareModalMode = 'folder' | 'note' | 'join' | null

interface ShareModalState {
  mode: ShareModalMode
  folderId: string | null
  noteId: string | null
  openShareFolder: (folderId: string) => void
  openShareNote: (noteId: string) => void
  openJoinModal: () => void
  closeShareModal: () => void
}

export const useShareModalStore = create<ShareModalState>((set) => ({
  mode: null,
  folderId: null,
  noteId: null,
  openShareFolder: (folderId) => set({ mode: 'folder', folderId, noteId: null }),
  openShareNote: (noteId) => set({ mode: 'note', noteId, folderId: null }),
  openJoinModal: () => set({ mode: 'join', folderId: null, noteId: null }),
  closeShareModal: () => set({ mode: null, folderId: null, noteId: null }),
}))

