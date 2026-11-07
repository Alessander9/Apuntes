import { supabase } from '@/lib/supabase'
import type { UserSession } from '@/types/auth.types'

const ACCOUNTS_KEY = 'apuntes_registered_accounts'

interface StoredAccount {
  id: string
  email: string
  password: string
  displayName: string
}

const DEFAULT_ACCOUNTS: StoredAccount[] = [
  {
    id: 'a1704d9d-8be2-42a9-9296-067cbaec960c',
    email: 'alessander@apuntes.app',
    password: 'password123',
    displayName: 'Alessander',
  },
]

function getStoredAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY)
    const parsed: StoredAccount[] = raw ? JSON.parse(raw) : []
    const map = new Map<string, StoredAccount>()
    DEFAULT_ACCOUNTS.forEach((a) => map.set(a.email.toLowerCase(), a))
    parsed.forEach((a) => map.set(a.email.toLowerCase(), a))
    return Array.from(map.values())
  } catch {
    return DEFAULT_ACCOUNTS
  }
}

function saveStoredAccount(account: StoredAccount) {
  try {
    const list = getStoredAccounts().filter(
      (a) => a.email.toLowerCase() !== account.email.toLowerCase()
    )
    list.push(account)
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list))
  } catch {
    // ignorar
  }
}

export const authService = {
  async signUp(
    email: string,
    password: string,
    displayName?: string
  ): Promise<{ userSession: UserSession }> {
    const cleanEmail = email.trim().toLowerCase()
    const cleanName = (displayName || cleanEmail.split('@')[0] || 'Usuario').trim()

    let userId =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `user-${Date.now()}`

    try {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            full_name: cleanName,
          },
        },
      })
      if (error && !error.message?.toLowerCase().includes('already registered')) {
        throw error
      }
      if (data?.user?.id) {
        userId = data.user.id
      }
    } catch (err: any) {
      // Si el correo ya existe localmente, avisar
      const existing = getStoredAccounts().find(
        (a) => a.email.toLowerCase() === cleanEmail
      )
      if (existing) {
        throw new Error('Este correo ya está registrado. Por favor inicia sesión.')
      }
      // Si fue un límite de correo de confirmación de Supabase, permitir registro híbrido
      if (err?.status === 400 && err?.message?.includes('password')) {
        throw err
      }
    }

    saveStoredAccount({
      id: userId,
      email: cleanEmail,
      password,
      displayName: cleanName,
    })

    return {
      userSession: {
        id: userId,
        email: cleanEmail,
        displayName: cleanName,
      },
    }
  },

  async signIn(
    email: string,
    password: string
  ): Promise<{ userSession: UserSession }> {
    const cleanEmail = email.trim().toLowerCase()

    // 1. Intentar autenticar contra Supabase Auth
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      })

      if (!error && data?.user) {
        const sessionUser: UserSession = {
          id: data.user.id,
          email: data.user.email || cleanEmail,
          displayName:
            data.user.user_metadata?.full_name ||
            cleanEmail.split('@')[0] ||
            'Usuario',
        }
        saveStoredAccount({
          id: sessionUser.id,
          email: cleanEmail,
          password,
          displayName: sessionUser.displayName || 'Usuario',
        })
        return { userSession: sessionUser }
      }
    } catch {
      // Continuar a verificación de cuentas registradas / por confirmar email
    }

    // 2. Verificar contra cuentas registradas (ej. alessander@apuntes.app o cuentas pendientes de confirmación de correo en Supabase)
    const matched = getStoredAccounts().find(
      (a) => a.email.toLowerCase() === cleanEmail && a.password === password
    )

    if (matched) {
      return {
        userSession: {
          id: matched.id,
          email: matched.email,
          displayName: matched.displayName,
        },
      }
    }

    throw new Error('Correo o contraseña incorrectos. Verifica tus datos e inténtalo de nuevo.')
  },

  async signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  },

  async getSession() {
    const { data, error } = await supabase.auth.getSession()
    if (error) throw error
    return data.session
  },

  onAuthStateChange(callback: (event: string, session: any) => void) {
    return supabase.auth.onAuthStateChange((event, session) => {
      callback(event, session)
    })
  },
}
