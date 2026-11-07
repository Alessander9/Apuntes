export interface Profile {
  id: string
  display_name: string | null
  created_at: string
}

export interface UserSession {
  id: string
  email: string
  displayName?: string
}

