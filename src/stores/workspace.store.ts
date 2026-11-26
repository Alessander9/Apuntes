import { foldersService } from '@/services/folders.service'
import { notesService } from '@/services/notes.service'
import { collaborationService, type OnlinePeer } from '@/services/collaboration.service'
import { historyService } from '@/services/history.service'
import { useAuthStore } from '@/stores/auth.store'
import type {
  Folder,
  CreateFolderInput,
  UpdateFolderInput,
  Collaborator,
  CollaboratorRole,
} from '@/types/folder.types'
import type { Note, NoteFilter, NoteSortBy, NotesViewMode, UpdateNoteInput } from '@/types/note.types'
import type { JSONContent } from '@tiptap/react'
import { create } from 'zustand'

export type SyncStatus = 'idle' | 'saving' | 'saved' | 'error'
export type MobileView = 'sidebar' | 'list' | 'editor'

interface WorkspaceState {
  // Datos
  notes: Note[]
  folders: Folder[]
  activeNoteId: string | null
  filter: NoteFilter
  searchQuery: string
  sortBy: NoteSortBy
  unlockedNoteIds: string[]
  onlinePeers: OnlinePeer[]
  
  // UI & Sync
  syncStatus: SyncStatus
  mobileView: MobileView
  viewMode: NotesViewMode
  isLoading: boolean
  errorMessage: string | null

  // Acciones de UI / Navegación
  setFilter: (filter: NoteFilter) => void
  setSearchQuery: (query: string) => void
  setSortBy: (sortBy: NoteSortBy) => void
  setViewMode: (viewMode: NotesViewMode) => void
  setActiveNoteId: (id: string | null) => void
  setMobileView: (view: MobileView) => void
  setSyncStatus: (status: SyncStatus) => void
  unlockNoteSession: (id: string) => void
  lockNoteSession: (id: string) => void

  // Carga inicial y colaboración
  reorderFolders: (startIndex: number, endIndex: number) => void
  fetchInitialData: () => Promise<void>
  shareFolder: (
    folderId: string,
    updates: {
      is_shared: boolean
      shared_role: CollaboratorRole
      collaborators: Collaborator[]
    }
  ) => Promise<void>
  shareNote: (
    noteId: string,
    updates: {
      is_shared: boolean
      shared_role: CollaboratorRole
      collaborators: Collaborator[]
    }
  ) => Promise<void>
  importSharedPackage: (
    rawInput: string
  ) => Promise<{ type: 'folder' | 'note'; name: string } | null>

  // Operaciones de Carpetas
  createFolder: (input: string | CreateFolderInput) => Promise<Folder>
  updateFolder: (id: string, input: string | UpdateFolderInput) => Promise<Folder>
  deleteFolder: (id: string) => Promise<void>

  // Operaciones de Notas
  createNote: (folderId?: string | null, template?: { title: string; content: JSONContent }) => Promise<Note>
  updateNoteLocal: (id: string, updates: Partial<Note>) => void
  saveNoteRemote: (id: string, updates: UpdateNoteInput) => Promise<void>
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

  // Getters computados
  getActiveNote: () => Note | null
  getFilteredNotes: () => Note[]
}

const NOTES_VIEW_MODE_KEY = 'apuntes_notes_view_mode'

function getInitialViewMode(): NotesViewMode {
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

let saveDebounceTimer: ReturnType<typeof setTimeout> | null = null

export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  notes: [],
  folders: [],
  activeNoteId: null,
  filter: { type: 'all' },
  searchQuery: '',
  sortBy: 'updated_desc',
  unlockedNoteIds: [],
  onlinePeers: [],
  syncStatus: 'idle',
  mobileView: 'list',
  viewMode: getInitialViewMode(),
  isLoading: false,
  errorMessage: null,

  reorderFolders: (startIndex, endIndex) => {
    const list = [...get().folders]
    const [moved] = list.splice(startIndex, 1)
    if (moved) {
      list.splice(endIndex, 0, moved)
      set({ folders: list })
    }
  },

  setFilter: (filter) => {
    set({ filter, searchQuery: '' })
    // Si estamos en móvil y seleccionamos filtro, pasar a ver la lista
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

  setActiveNoteId: (activeNoteId) => {
    const prevActiveId = get().activeNoteId
    // Si había un guardado pendiente de la nota saliente, hacer flush de inmediato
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

  setMobileView: (mobileView) => set({ mobileView }),
  setSyncStatus: (syncStatus) => set({ syncStatus }),

  fetchInitialData: async () => {
    set({ isLoading: true, errorMessage: null })
    try {
      // 1. Verificar si hay un enlace colaborativo en la URL (?collab=...)
      if (typeof window !== 'undefined' && window.location.search.includes('collab=')) {
        collaborationService.importFromShareInput(window.location.href)
        // Limpiar el parámetro de la URL sin recargar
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
          set({ activeNoteId: firstActive.id })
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
    } catch (err: any) {
      set({ errorMessage: err.message || 'Error al cargar los datos' })
    } finally {
      set({ isLoading: false })
    }
  },

  shareFolder: async (folderId, updates) => {
    const updatedFolder = await foldersService.updateFolder(folderId, {
      is_shared: updates.is_shared,
      shared_role: updates.shared_role,
      collaborators: updates.collaborators,
    })

    // Todas las notas dentro de la carpeta heredan el estado compartido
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
      // Las notas que estaban en esa carpeta pasan a no tener carpeta
      const updatedNotes = state.notes.map((n) =>
        n.folder_id === id ? { ...n, folder_id: null } : n
      )
      const remainingFolders = state.folders.filter((f) => f.id !== id)
      // Si el filtro actual era esa carpeta, volver a 'all'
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
    // 1. Guardado inmediato en memoria local (0 latencia para la interfaz)
    if (updates) {
      get().updateNoteLocal(id, updates)
    }

    // 2. Indicador sutil de guardado en segundo plano
    set({ syncStatus: 'saving' })

    // 3. Reiniciar temporizador de inactividad estilo Simplenote (1000ms tras dejar de escribir)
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

        // NUNCA sobreescribir el texto o título activo con una respuesta de red desactualizada
        set((state) => ({
          syncStatus: 'saved',
          notes: state.notes.map((n) =>
            n.id === id
              ? { ...n, updated_at: savedNote?.updated_at || new Date().toISOString() }
              : n
          ),
        }))

        historyService.saveSnapshot(latestNote)

        // Si la nota o su carpeta está compartida, emitir actualización en tiempo real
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
    const newFavorite = !note.is_favorite
    get().updateNoteLocal(note.id, { is_favorite: newFavorite })
    try {
      await notesService.updateNote(note.id, { is_favorite: newFavorite })
    } catch {
      // Revertir en caso de fallo
      get().updateNoteLocal(note.id, { is_favorite: note.is_favorite })
    }
  },

  togglePin: async (note) => {
    const newPinned = !note.is_pinned
    get().updateNoteLocal(note.id, { is_pinned: newPinned })
    await notesService.updateNote(note.id, { is_pinned: newPinned })
  },

  setNoteColor: async (noteId, color) => {
    get().updateNoteLocal(noteId, { color })
    await notesService.updateNote(noteId, { color })
  },

  setNoteCover: async (noteId, cover_url) => {
    get().updateNoteLocal(noteId, { cover_url })
    await notesService.updateNote(noteId, { cover_url })
  },

  setNoteTags: async (noteId, tags) => {
    get().updateNoteLocal(noteId, { tags })
    await notesService.updateNote(noteId, { tags })
  },

  setNoteLockPin: async (noteId, pin) => {
    get().updateNoteLocal(noteId, { lock_pin: pin })
    await notesService.updateNote(noteId, { lock_pin: pin })
    if (!pin) {
      get().unlockNoteSession(noteId)
    } else {
      get().lockNoteSession(noteId)
    }
  },

  moveToTrash: async (id) => {
    get().updateNoteLocal(id, { is_deleted: true })
    try {
      await notesService.moveToTrash(id)
      const currentActive = get().activeNoteId
      if (currentActive === id) {
        // Seleccionar la siguiente nota disponible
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
    } catch (err: any) {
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
    const { notes, folders, filter, searchQuery } = get()

    // 1. Filtrar por estado de papelera y categorías
    let filtered = notes.filter((n) => {
      if (filter.type === 'trash') {
        return n.is_deleted
      }
      // Para 'all', 'favorites', 'shared' y 'folder', descartamos las eliminadas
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

    // 2. Filtrar por búsqueda de texto
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      filtered = filtered.filter((n) => {
        const titleMatch = (n.title || '').toLowerCase().includes(q)
        if (titleMatch) return true

        // Extraer texto plano de los nodos de Tiptap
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

    // 3. Ordenar: Primero las notas fijadas (is_pinned), luego según el criterio sortBy
    const { sortBy } = get()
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
}))
