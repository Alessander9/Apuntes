export interface Folder {
  id: string
  user_id: string
  name: string
  icon?: string
  color?: string
  created_at: string
  updated_at: string
}

export type CreateFolderInput = {
  name: string
  icon?: string
  color?: string
}

export type UpdateFolderInput = {
  name?: string
  icon?: string
  color?: string
}

