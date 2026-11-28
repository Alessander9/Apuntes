import type { JSONContent } from '@tiptap/react'
import type { Collaborator, CollaboratorRole } from './folder.types'

export interface Note {
  id: string
  user_id: string
  folder_id: string | null
  title: string
  content: JSONContent
  is_favorite: boolean
  is_deleted: boolean
  is_pinned?: boolean
  tags?: string[]
  color?: string | null
  cover_url?: string | null
  lock_pin?: string | null
  is_shared?: boolean
  shared_role?: CollaboratorRole
  collaborators?: Collaborator[]
  created_at: string
  updated_at: string
}

export type CreateNoteInput = {
  folder_id?: string | null
  title?: string
  content?: JSONContent
  is_pinned?: boolean
  tags?: string[]
  color?: string | null
  cover_url?: string | null
  is_shared?: boolean
  shared_role?: CollaboratorRole
  collaborators?: Collaborator[]
}

export type UpdateNoteInput = {
  title?: string
  content?: JSONContent
  folder_id?: string | null
  is_favorite?: boolean
  is_deleted?: boolean
  is_pinned?: boolean
  tags?: string[]
  color?: string | null
  cover_url?: string | null
  lock_pin?: string | null
  is_shared?: boolean
  shared_role?: CollaboratorRole
  collaborators?: Collaborator[]
}

export type NoteSortBy = 'updated_desc' | 'created_desc' | 'title_asc'

export type NotesViewMode = 'list' | 'cards' | 'compact' | 'kanban'

export type NoteFilter = 
  | { type: 'all' }
  | { type: 'open' }
  | { type: 'favorites' }
  | { type: 'shared' }
  | { type: 'trash' }
  | { type: 'folder'; folderId: string }

