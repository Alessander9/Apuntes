import { authService } from '@/services/auth.service'
import type { UserSession } from '@/types/auth.types'
import { create } from 'zustand'

const AUTH_STORAGE_KEY = 'apuntes_user_session'

function getSavedUser(): UserSession {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignorar
  }
  return {
    id: 'a1704d9d-8be2-42a9-9296-067cbaec960c',
    email: 'alessander@apuntes.app',
    displayName: 'Alessander',
  }
}

interface AuthState {
  user: UserSession | null
  loading: boolean
  setUser: (user: UserSession | null) => void
  checkAuth: () => Promise<void>
  signOut: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set) => ({
  user: getSavedUser(),
  loading: false,

  setUser: (user) => {
    if (user) {
      try {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user))
      } catch (e) {
        console.error(e)
      }
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY)
    }
    set({ user })
  },

  checkAuth: async () => {
    try {
      const session = await authService.getSession()
      if (session?.user) {
        const loggedUser: UserSession = {
          id: session.user.id,
          email: session.user.email || '',
          displayName: session.user.user_metadata?.full_name || 'Alessander',
        }
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(loggedUser))
        set({ user: loggedUser, loading: false })
        return
      }
    } catch {
      // Si falla la verificación remota, mantener sesión local persistida
    }
    const saved = getSavedUser()
    set({ user: saved, loading: false })
  },

  signOut: async () => {
    try {
      await authService.signOut()
    } catch {
      // Ignorar si no había sesión remota
    }
    localStorage.removeItem(AUTH_STORAGE_KEY)
    set({ user: null })
  },
}))
