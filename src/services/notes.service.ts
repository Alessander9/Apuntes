import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { useAuthStore } from '@/stores/auth.store'
import { storageService } from '@/services/storage.service'
import type { CreateNoteInput, Note, UpdateNoteInput } from '@/types/note.types'
import type { Collaborator, CollaboratorRole } from '@/types/folder.types'

const LOCAL_STORAGE_KEY = 'apuntes_notes_data'
const LOCAL_NOTES_META_KEY = 'apuntes_notes_meta'
const SHARED_NOTES_KEY = 'apuntes_shared_notes'

interface NoteExtraMeta {
  is_pinned?: boolean
  tags?: string[]
  color?: string | null
  cover_url?: string | null
  lock_pin?: string | null
  is_shared?: boolean
  shared_role?: CollaboratorRole
  collaborators?: Collaborator[]
}

export function getSharedNotesLocal(): Note[] {
  try {
    const raw = localStorage.getItem(SHARED_NOTES_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function saveSharedNoteLocal(note: Note) {
  try {
    const list = getSharedNotesLocal()
    const idx = list.findIndex((n) => n.id === note.id)
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...note }
    } else {
      list.unshift(note)
    }
    localStorage.setItem(SHARED_NOTES_KEY, JSON.stringify(list))
  } catch {
    // ignorar
  }
}

function getNotesMetaMap(): Record<string, NoteExtraMeta> {
  try {
    const raw = localStorage.getItem(LOCAL_NOTES_META_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

function saveNoteMeta(id: string, meta: Partial<NoteExtraMeta>) {
  try {
    const map = getNotesMetaMap()
    map[id] = { ...(map[id] || {}), ...meta }
    localStorage.setItem(LOCAL_NOTES_META_KEY, JSON.stringify(map))
  } catch {
    // ignorar
  }
}

function enrichNoteWithMeta(note: Note): Note {
  const meta = getNotesMetaMap()[note.id]
  return {
    ...note,
    is_pinned: note.is_pinned ?? meta?.is_pinned ?? false,
    tags: note.tags ?? meta?.tags ?? [],
    color: note.color !== undefined ? note.color : (meta?.color ?? null),
    cover_url: note.cover_url !== undefined ? note.cover_url : (meta?.cover_url ?? null),
    lock_pin: note.lock_pin !== undefined ? note.lock_pin : (meta?.lock_pin ?? null),
    is_shared: note.is_shared ?? meta?.is_shared ?? false,
    shared_role: note.shared_role ?? meta?.shared_role ?? 'editor',
    collaborators: note.collaborators ?? meta?.collaborators ?? [],
  }
}

function generateUUID(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

function getLocalNotes(): Note[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY)
    if (!raw) {
      const defaultNotes: Note[] = [
        {
          id: generateUUID(),
          user_id: 'local-user',
          folder_id: null,
          title: 'Bienvenido a Apuntes',
          content: {
            type: 'doc',
            content: [
              {
                type: 'heading',
                attrs: { level: 1 },
                content: [{ type: 'text', text: '¡Bienvenido a Apuntes!' }],
              },
              {
                type: 'paragraph',
                content: [
                  {
                    type: 'text',
                    text: 'Una aplicación de notas minimalista y rápida inspirada en Simplenote y Upnote.',
                  },
                ],
              },
            ],
          },
          is_favorite: true,
          is_deleted: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ]
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(defaultNotes))
      return defaultNotes
    }
    return JSON.parse(raw)
  } catch {
    return []
  }
}

function saveLocalNotes(notes: Note[]) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(notes))
  } catch (e) {
    console.error('Error al guardar notas localmente:', e)
  }
}

async function getActiveUserId(): Promise<string> {
  try {
    const { data: userData } = await supabase.auth.getUser()
    if (userData?.user?.id) return userData.user.id
  } catch {
    // ignorar
  }
  return useAuthStore.getState().user?.id || 'a1704d9d-8be2-42a9-9296-067cbaec960c'
}

export const notesService = {
  async getNotes(): Promise<Note[]> {
    const sharedNotes = getSharedNotesLocal().map(enrichNoteWithMeta)
    const mergeNotes = (ownNotes: Note[]): Note[] => {
      const map = new Map<string, Note>()
      ownNotes.map(enrichNoteWithMeta).forEach((n) => map.set(n.id, n))
      sharedNotes.forEach((sn) => {
        if (!map.has(sn.id)) {
          map.set(sn.id, sn)
        } else {
          const existing = map.get(sn.id)!
          // Si la nota compartida es más reciente, usar su contenido
          if (new Date(sn.updated_at).getTime() > new Date(existing.updated_at).getTime()) {
            map.set(sn.id, { ...existing, ...sn })
          } else {
            map.set(sn.id, {
              ...existing,
              is_shared: true,
              shared_role: sn.shared_role || existing.shared_role || 'editor',
              collaborators: sn.collaborators || existing.collaborators || [],
            })
          }
        }
      })
      return Array.from(map.values()).sort(
        (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
      )
    }

    if (!isSupabaseConfigured) {
      return mergeNotes(getLocalNotes())
    }

    try {
      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .order('updated_at', { ascending: false })

      if (error) throw error
      if (data && data.length > 0) return mergeNotes(data)
      return mergeNotes(getLocalNotes())
    } catch {
      return mergeNotes(getLocalNotes())
    }
  },

  async createNote(input: CreateNoteInput = {}): Promise<Note> {
    const userId = await getActiveUserId()
    const noteId = generateUUID()
    const defaultContent = {
      type: 'doc',
      content: [{ type: 'paragraph' }],
    }

    const localNotes = getLocalNotes()
    const newNote: Note = {
      id: noteId,
      user_id: userId,
      folder_id: input.folder_id || null,
      title: input.title || '',
      content: input.content || defaultContent,
      is_favorite: false,
      is_deleted: false,
      is_pinned: input.is_pinned || false,
      tags: input.tags || [],
      color: input.color || null,
      lock_pin: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    localNotes.unshift(newNote)
    saveLocalNotes(localNotes)
    saveNoteMeta(noteId, {
      is_pinned: newNote.is_pinned,
      tags: newNote.tags,
      color: newNote.color,
    })

    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase
          .from('notes')
          .insert({
            id: noteId,
            user_id: userId,
            folder_id: input.folder_id || null,
            title: input.title || '',
            content: input.content || defaultContent,
            is_favorite: false,
            is_deleted: false,
          })
          .select()
          .single()

        if (!error && data) return enrichNoteWithMeta(data)
      } catch (err) {
        console.warn('Fallback local para nota:', err)
      }
    }

    return enrichNoteWithMeta(newNote)
  },

  async updateNote(id: string, updates: UpdateNoteInput): Promise<Note> {
    const metaUpdates: Partial<NoteExtraMeta> = {}
    if (updates.is_pinned !== undefined) metaUpdates.is_pinned = updates.is_pinned
    if (updates.tags !== undefined) metaUpdates.tags = updates.tags
    if (updates.color !== undefined) metaUpdates.color = updates.color
    if (updates.cover_url !== undefined) metaUpdates.cover_url = updates.cover_url
    if (updates.lock_pin !== undefined) metaUpdates.lock_pin = updates.lock_pin
    if (updates.is_shared !== undefined) metaUpdates.is_shared = updates.is_shared
    if (updates.shared_role !== undefined) metaUpdates.shared_role = updates.shared_role
    if (updates.collaborators !== undefined) metaUpdates.collaborators = updates.collaborators
    if (Object.keys(metaUpdates).length > 0) {
      saveNoteMeta(id, metaUpdates)
    }

    const localNotes = getLocalNotes()
    const index = localNotes.findIndex((n) => n.id === id)
    let updatedNote: Note = {
      id,
      user_id: 'user',
      folder_id: null,
      title: '',
      content: { type: 'doc', content: [] },
      is_favorite: false,
      is_deleted: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      ...updates,
    }

    if (index !== -1) {
      updatedNote = {
        ...localNotes[index],
        ...updates,
        updated_at: new Date().toISOString(),
      }
      localNotes[index] = updatedNote
      saveLocalNotes(localNotes)
    }

    if (isSupabaseConfigured) {
      try {
        // Enviar solo columnas estándar de la tabla notes de Supabase
        const dbPayload: Record<string, unknown> = {
          updated_at: new Date().toISOString(),
        }
        if (updates.title !== undefined) dbPayload.title = updates.title
        if (updates.content !== undefined) dbPayload.content = updates.content
        if (updates.folder_id !== undefined) dbPayload.folder_id = updates.folder_id
        if (updates.is_favorite !== undefined) dbPayload.is_favorite = updates.is_favorite
        if (updates.is_deleted !== undefined) dbPayload.is_deleted = updates.is_deleted

        const { data, error } = await supabase
          .from('notes')
          .update(dbPayload)
          .eq('id', id)
          .select()
          .single()

        if (!error && data) return enrichNoteWithMeta(data)
      } catch (err) {
        console.warn('Fallback local para updateNote:', err)
      }
    }

    return enrichNoteWithMeta(updatedNote)
  },

  async duplicateNote(note: Note): Promise<Note> {
    const titleCopy = note.title ? `${note.title} (Copia)` : 'Sin título (Copia)'
    return this.createNote({
      folder_id: note.folder_id,
      title: titleCopy,
      content: note.content,
    })
  },

  async moveToTrash(id: string): Promise<Note> {
    return this.updateNote(id, { is_deleted: true })
  },

  async restoreFromTrash(id: string): Promise<Note> {
    return this.updateNote(id, { is_deleted: false })
  },

  async deletePermanently(noteId: string): Promise<void> {
    try {
      await storageService.deleteNoteImages(noteId)
    } catch (e) {
      console.warn('Error al eliminar imágenes asociadas:', e)
    }

    const localNotes = getLocalNotes()
    saveLocalNotes(localNotes.filter((n) => n.id !== noteId))

    if (isSupabaseConfigured) {
      try {
        await supabase.from('notes').delete().eq('id', noteId)
      } catch (err) {
        console.warn('Error al eliminar nota en Supabase:', err)
      }
    }
  },
}
