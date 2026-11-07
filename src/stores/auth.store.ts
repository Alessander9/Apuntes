import { authService } from '@/services/auth.service'
import type { UserSession } from '@/types/auth.types'
import { create } from 'zustand'

const AUTH_STORAGE_KEY = 'apuntes_user_session'

function getSavedUser(): UserSession | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && parsed.id && parsed.email) {
        return parsed
      }
    }
  } catch {
    // ignorar
  }
  return null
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
          displayName:
            session.user.user_metadata?.full_name ||
            session.user.email?.split('@')[0] ||
            'Usuario',
        }
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(loggedUser))
        set({ user: loggedUser, loading: false })
        return
      }
    } catch {
      // Si no hay sesión activa en Supabase, verificar si hay sesión guardada localmente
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
