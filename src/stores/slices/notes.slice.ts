import type { StateCreator } from 'zustand'
import { notesService } from '@/services/notes.service'
import { collaborationService } from '@/services/collaboration.service'
import { historyService } from '@/services/history.service'
import type { Note, UpdateNoteInput } from '@/types/note.types'
import type { JSONContent } from '@tiptap/react'
import type { WorkspaceState, SyncStatus } from '@/stores/workspace.store'

let saveDebounceTimer: ReturnType<typeof setTimeout> | null = null

export interface NotesSlice {
  notes: Note[]
  activeNoteId: string | null
  syncStatus: SyncStatus

  setActiveNoteId: (id: string | null) => void
  setSyncStatus: (status: SyncStatus) => void
  createNote: (folderId?: string | null, template?: { title: string; content: JSONContent }) => Promise<Note>
  updateNoteLocal: (id: string, updates: Partial<Note>) => void
  saveNoteRemote: (id: string, updates: UpdateNoteInput) => Promise<void>
  mutateNote: (id: string, patch: Partial<Note>) => Promise<void>
  duplicateNote: (note: Note) => Promise<Note>
  toggleFavorite: (note: Note) => Promise<void>
  togglePin: (note: Note) => Promise<void>
  setNoteColor: (noteId: string, color: string | null) => Promise<void>
  setNoteCover: (noteId: string, cover_url: string | null) => Promise<void>
  setNoteTags: (noteId: string, tags: string[]) => Promise<void>
  setNoteLockPin: (noteId: string, pin: string | null) => Promise<void>
  moveToTrash: (id: string) => Promise<void>
  restoreFromTrash: (id: string) => Promise<void>
  deletePermanently: (id: string) => Promise<void>
  moveNoteToFolder: (noteId: string, folderId: string | null) => Promise<void>
  getActiveNote: () => Note | null
  getFilteredNotes: () => Note[]
}

export const createNotesSlice: StateCreator<
  WorkspaceState,
  [],
  [],
  NotesSlice
> = (set, get) => ({
  notes: [],
  activeNoteId: null,
  syncStatus: 'idle',

  setActiveNoteId: (activeNoteId) => {
    const prevActiveId = get().activeNoteId
    if (saveDebounceTimer && prevActiveId && prevActiveId !== activeNoteId) {
      clearTimeout(saveDebounceTimer)
      saveDebounceTimer = null
      const noteToSave = get().notes.find((n) => n.id === prevActiveId)
      if (noteToSave) {
        notesService
          .updateNote(prevActiveId, {
            title: noteToSave.title,
            content: noteToSave.content,
            folder_id: noteToSave.folder_id,
            is_favorite: noteToSave.is_favorite,
            is_deleted: noteToSave.is_deleted,
          })
          .catch((e) => console.warn('Error al hacer flush de nota saliente:', e))
      }
    }
    set({ activeNoteId, mobileView: activeNoteId ? 'editor' : 'list' })
  },

  setSyncStatus: (syncStatus) => set({ syncStatus }),

  createNote: async (folderId, template) => {
    const currentFilter = get().filter
    const targetFolderId =
      folderId !== undefined
        ? folderId
        : currentFilter.type === 'folder'
        ? currentFilter.folderId
        : null

    const newNote = await notesService.createNote({
      folder_id: targetFolderId,
      title: template?.title || '',
      content: template?.content || undefined,
    })
    set((state) => ({
      notes: [newNote, ...state.notes],
      activeNoteId: newNote.id,
      mobileView: 'editor',
      syncStatus: 'saved',
    }))
    historyService.saveSnapshot(newNote)
    return newNote
  },

  updateNoteLocal: (id, updates) => {
    set((state) => ({
      notes: state.notes.map((note) =>
        note.id === id ? { ...note, ...updates, updated_at: new Date().toISOString() } : note
      ),
    }))
  },

  saveNoteRemote: async (id, updates) => {
    if (updates) {
      get().updateNoteLocal(id, updates)
    }

    set({ syncStatus: 'saving' })

    if (saveDebounceTimer) {
      clearTimeout(saveDebounceTimer)
    }

    saveDebounceTimer = setTimeout(async () => {
      try {
        const latestNote = get().notes.find((n) => n.id === id)
        if (!latestNote) return

        const savedNote = await notesService.updateNote(id, {
          title: latestNote.title,
          content: latestNote.content,
          folder_id: latestNote.folder_id,
          is_favorite: latestNote.is_favorite,
          is_deleted: latestNote.is_deleted,
        })

        set((state) => ({
          syncStatus: 'saved',
          notes: state.notes.map((n) =>
            n.id === id
              ? { ...n, updated_at: savedNote?.updated_at || new Date().toISOString() }
              : n
          ),
        }))

        historyService.saveSnapshot(latestNote)

        const updatedLocal = get().notes.find((n) => n.id === id)
        if (updatedLocal) {
          const parentFolder = get().folders.find((f) => f.id === updatedLocal.folder_id)
          if (updatedLocal.is_shared || parentFolder?.is_shared) {
            collaborationService.broadcastNoteSync({
              ...updatedLocal,
              is_shared: true,
            })
          }
        }
      } catch (err) {
        console.error('Error al sincronizar nota en segundo plano:', err)
        set({ syncStatus: 'error' })
      } finally {
        saveDebounceTimer = null
      }
    }, 1000)
  },

  mutateNote: async (id: string, patch: Partial<Note>) => {
    const previousNote = get().notes.find((n) => n.id === id)
    if (!previousNote) return

    get().updateNoteLocal(id, patch)

    if ('lock_pin' in patch) {
      if (!patch.lock_pin) {
        get().unlockNoteSession(id)
      } else {
        get().lockNoteSession(id)
      }
    }

    try {
      const updated = await notesService.updateNote(id, patch as UpdateNoteInput)
      const currentFolderId = patch.folder_id ?? previousNote.folder_id
      const parentFolder = get().folders.find((f) => f.id === currentFolderId)
      if (updated.is_shared || parentFolder?.is_shared) {
        collaborationService.broadcastNoteSync({
          ...updated,
          is_shared: true,
        })
      }
    } catch (err) {
      console.error('Error al mutar nota en persistencia, revirtiendo estado:', err)
      get().updateNoteLocal(id, previousNote)
      throw err
    }
  },

  duplicateNote: async (note) => {
    const duplicated = await notesService.duplicateNote(note)
    set((state) => ({
      notes: [duplicated, ...state.notes],
      activeNoteId: duplicated.id,
      mobileView: 'editor',
      syncStatus: 'saved',
    }))
    return duplicated
  },

  toggleFavorite: async (note) => {
    await get().mutateNote(note.id, { is_favorite: !note.is_favorite })
  },

  togglePin: async (note) => {
    await get().mutateNote(note.id, { is_pinned: !note.is_pinned })
  },

  setNoteColor: async (noteId, color) => {
    await get().mutateNote(noteId, { color })
  },

  setNoteCover: async (noteId, cover_url) => {
    await get().mutateNote(noteId, { cover_url })
  },

  setNoteTags: async (noteId, tags) => {
    await get().mutateNote(noteId, { tags })
  },

  setNoteLockPin: async (noteId, pin) => {
    await get().mutateNote(noteId, { lock_pin: pin })
  },

  moveToTrash: async (id) => {
    get().updateNoteLocal(id, { is_deleted: true })
    try {
      await notesService.moveToTrash(id)
      const currentActive = get().activeNoteId
      if (currentActive === id) {
        const available = get().notes.filter((n) => !n.is_deleted && n.id !== id)
        set({ activeNoteId: available[0]?.id || null })
      }
    } catch {
      get().updateNoteLocal(id, { is_deleted: false })
    }
  },

  restoreFromTrash: async (id) => {
    get().updateNoteLocal(id, { is_deleted: false })
    try {
      await notesService.restoreFromTrash(id)
    } catch {
      get().updateNoteLocal(id, { is_deleted: true })
    }
  },

  deletePermanently: async (id) => {
    try {
      await notesService.deletePermanently(id)
      set((state) => ({
        notes: state.notes.filter((n) => n.id !== id),
        activeNoteId: state.activeNoteId === id ? null : state.activeNoteId,
      }))
    } catch (err: unknown) {
      console.error('Error al eliminar definitivamente:', err)
    }
  },

  moveNoteToFolder: async (noteId, folderId) => {
    get().updateNoteLocal(noteId, { folder_id: folderId })
    await notesService.updateNote(noteId, { folder_id: folderId })
  },

  getActiveNote: () => {
    const { notes, activeNoteId } = get()
    return notes.find((n) => n.id === activeNoteId) || null
  },

  getFilteredNotes: () => {
    const { notes, folders, filter, searchQuery, sortBy } = get()

    let filtered = notes.filter((n) => {
      if (filter.type === 'trash') {
        return n.is_deleted
      }
      if (n.is_deleted) return false

      if (filter.type === 'favorites') {
        return n.is_favorite
      }
      if (filter.type === 'shared') {
        const parentFolder = folders.find((f) => f.id === n.folder_id)
        return Boolean(n.is_shared || parentFolder?.is_shared)
      }
      if (filter.type === 'folder') {
        return n.folder_id === filter.folderId
      }
      return true
    })

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      filtered = filtered.filter((n) => {
        const titleMatch = (n.title || '').toLowerCase().includes(q)
        if (titleMatch) return true

        const extractText = (node: JSONContent): string => {
          if (!node) return ''
          if (node.text) return node.text
          if (node.content && Array.isArray(node.content)) {
            return node.content.map(extractText).join(' ')
          }
          return ''
        }

        const bodyText = extractText(n.content).toLowerCase()
        const tagMatch = (n.tags || []).some((t) => t.toLowerCase().includes(q))
        return bodyText.includes(q) || tagMatch
      })
    }

    filtered = [...filtered].sort((a, b) => {
      if (!a.is_deleted && !b.is_deleted) {
        const pinA = a.is_pinned ? 1 : 0
        const pinB = b.is_pinned ? 1 : 0
        if (pinA !== pinB) return pinB - pinA
      }

      if (sortBy === 'title_asc') {
        return (a.title || 'Sin título').localeCompare(b.title || 'Sin título')
      }
      if (sortBy === 'created_desc') {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      }
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    })

    return filtered
  },
})
