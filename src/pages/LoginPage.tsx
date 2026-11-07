import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { authService } from '@/services/auth.service'
import { useAuthStore } from '@/stores/auth.store'
import { Users, KeyRound } from 'lucide-react'

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { setUser } = useAuthStore()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const hasSharedInvite = searchParams.get('shared') === '1'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const { userSession } = await authService.signIn(email, password)
      setUser(userSession)
      navigate('/')
    } catch (err: any) {
      setError(err.message || 'Error al iniciar sesión')
    } finally {
      setLoading(false)
    }
  }

  const handleFillDemoAccount = () => {
    setEmail('alessander@apuntes.app')
    setPassword('password123')
    setError(null)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50/70 dark:bg-slate-950 p-4 transition-colors">
      <div className="w-full max-w-sm rounded-2xl border border-gray-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 sm:p-8 shadow-xl">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white font-bold text-xl shadow-md mb-3">
            N
          </div>
          <h1 className="text-xl font-bold tracking-tight text-gray-900 dark:text-slate-100">
            Iniciar sesión en Apuntes
          </h1>
          <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
            Ingresa con tu cuenta personal o colaborativa
          </p>
        </div>

        {hasSharedInvite && (
          <div className="mt-4 flex items-center gap-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/70 dark:border-emerald-800/60 p-3 text-xs text-emerald-700 dark:text-emerald-300">
            <Users className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              Inicia sesión o crea una cuenta para abrir la carpeta o nota compartida contigo.
            </span>
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-xl bg-red-50 dark:bg-red-950/50 p-3 text-xs text-red-600 dark:text-red-300 border border-red-100 dark:border-red-900/50">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-slate-300 mb-1.5">
              Correo electrónico
            </label>
            <input
              type="email"
              required
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@correo.com"
              className="w-full rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-slate-300 mb-1.5">
              Contraseña
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-blue-600 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Verificando cuenta...' : 'Iniciar sesión'}
          </button>
        </form>

        {/* Acceso rápido de autocompletado de cuenta principal */}
        <div className="mt-4 pt-3 border-t border-gray-100 dark:border-slate-800">
          <button
            type="button"
            onClick={handleFillDemoAccount}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50/70 dark:bg-slate-800/50 py-2 text-[11px] font-medium text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
          >
            <KeyRound className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
            <span>Rellenar cuenta principal (`alessander@apuntes.app`)</span>
          </button>
        </div>

        <div className="mt-5 text-center text-xs text-gray-500 dark:text-slate-400">
          ¿No tienes una cuenta?{' '}
          <Link to="/register" className="font-semibold text-blue-600 dark:text-blue-400 hover:underline">
            Crear cuenta nueva
          </Link>
        </div>
      </div>
    </div>
  )
}
