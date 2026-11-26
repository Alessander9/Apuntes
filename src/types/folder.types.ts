export type CollaboratorRole = 'editor' | 'viewer'

export interface Collaborator {
  email: string
  role: CollaboratorRole
  added_at: string
}

export interface ShareConfig {
  is_shared: boolean
  shared_role: CollaboratorRole
  collaborators: Collaborator[]
}

export interface Folder {
  id: string
  user_id: string
  name: string
  icon?: string
  color?: string
  cover_url?: string | null
  is_shared?: boolean
  shared_role?: CollaboratorRole
  collaborators?: Collaborator[]
  owner_email?: string
  created_at: string
  updated_at: string
}

export type CreateFolderInput = {
  name: string
  icon?: string
  color?: string
  cover_url?: string | null
  is_shared?: boolean
  shared_role?: CollaboratorRole
  collaborators?: Collaborator[]
}

export type UpdateFolderInput = {
  name?: string
  icon?: string
  color?: string
  cover_url?: string | null
  is_shared?: boolean
  shared_role?: CollaboratorRole
  collaborators?: Collaborator[]
}

