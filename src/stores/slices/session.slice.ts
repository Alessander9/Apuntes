import type { StateCreator } from 'zustand'
import type { NoteFilter, NoteSortBy, NotesViewMode } from '@/types/note.types'
import type { WorkspaceState, MobileView } from '@/stores/workspace.store'

const NOTES_VIEW_MODE_KEY = 'apuntes_notes_view_mode'

export function getInitialViewMode(): NotesViewMode {
  try {
    const saved = localStorage.getItem(NOTES_VIEW_MODE_KEY) as NotesViewMode | null
    if (saved === 'list' || saved === 'cards' || saved === 'compact' || saved === 'kanban') {
      return saved
    }
  } catch {
    // ignorar
  }
  return 'list'
}

export interface SessionSlice {
  filter: NoteFilter
  searchQuery: string
  sortBy: NoteSortBy
  unlockedNoteIds: string[]
  mobileView: MobileView
  viewMode: NotesViewMode
  isLoading: boolean
  errorMessage: string | null

  setFilter: (filter: NoteFilter) => void
  setSearchQuery: (query: string) => void
  setSortBy: (sortBy: NoteSortBy) => void
  setViewMode: (viewMode: NotesViewMode) => void
  setMobileView: (view: MobileView) => void
  unlockNoteSession: (id: string) => void
  lockNoteSession: (id: string) => void
}

export const createSessionSlice: StateCreator<
  WorkspaceState,
  [],
  [],
  SessionSlice
> = (set) => ({
  filter: { type: 'open' },
  searchQuery: '',
  sortBy: 'updated_desc',
  unlockedNoteIds: [],
  mobileView: 'list',
  viewMode: getInitialViewMode(),
  isLoading: false,
  errorMessage: null,

  setFilter: (filter) => {
    set({ filter, searchQuery: '' })
    set({ mobileView: 'list' })
  },

  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSortBy: (sortBy) => set({ sortBy }),
  setViewMode: (viewMode) => {
    try {
      localStorage.setItem(NOTES_VIEW_MODE_KEY, viewMode)
    } catch {
      // ignorar
    }
    set({ viewMode })
  },
  setMobileView: (mobileView) => set({ mobileView }),
  unlockNoteSession: (id) =>
    set((s) => ({
      unlockedNoteIds: s.unlockedNoteIds.includes(id)
        ? s.unlockedNoteIds
        : [...s.unlockedNoteIds, id],
    })),
  lockNoteSession: (id) =>
    set((s) => ({
      unlockedNoteIds: s.unlockedNoteIds.filter((x) => x !== id),
    })),
})
