import type { JSONContent } from '@tiptap/react'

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
  lock_pin?: string | null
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
  lock_pin?: string | null
}

export type NoteSortBy = 'updated_desc' | 'created_desc' | 'title_asc'

export type NoteFilter = 
  | { type: 'all' }
  | { type: 'favorites' }
  | { type: 'trash' }
  | { type: 'folder'; folderId: string }

