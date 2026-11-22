import { useEffect } from 'react'
import { Sidebar } from './Sidebar'
import { NotesList } from './NotesList'
import { EditorPanel } from './EditorPanel'
import { useWorkspaceStore } from '@/stores/workspace.store'
import { useThemeStore } from '@/stores/theme.store'
import { isSupabaseConfigured } from '@/lib/supabase'
import { AlertTriangle } from 'lucide-react'
import { ConfirmModal } from '@/components/ui/ConfirmModal'
import { ContextMenu } from '@/components/ui/ContextMenu'
import { CommandPalette } from '@/components/ui/CommandPalette'
import { PinLockDialog } from '@/components/notes/PinLockDialog'
import { ShareModal } from '@/components/collaboration/ShareModal'
import { InstallPwaBanner } from '@/components/pwa/InstallPwaBanner'

export function AppLayout() {
  const { fetchInitialData, mobileView, setMobileView, createNote, isLoading, errorMessage } =
    useWorkspaceStore()
  const {
    initTheme,
    isSidebarCollapsed,
    isFocusMode,
    toggleSidebar,
    toggleFocusMode,
    toggleCommandPalette,
  } = useThemeStore()

  useEffect(() => {
    initTheme()
    fetchInitialData()
  }, [fetchInitialData, initTheme])

  // Atajos de teclado globales
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        toggleCommandPalette()
      } else if ((e.ctrlKey || e.metaKey) && e.key === '\\') {
        e.preventDefault()
        toggleSidebar()
      } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'f') {
        e.preventDefault()
        toggleFocusMode()
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n') {
        e.preventDefault()
        createNote()
      } else if (e.key === 'Escape' && mobileView === 'editor') {
        setMobileView('list')
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [mobileView, createNote, setMobileView, toggleCommandPalette, toggleSidebar, toggleFocusMode])

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 transition-colors">
      {/* Banner de aviso si falta configurar las llaves de Supabase en .env */}
      {!isSupabaseConfigured && (
        <div className="fixed top-0 left-0 right-0 z-50 flex items-center justify-center gap-2 bg-amber-500 px-4 py-1.5 text-xs font-medium text-white shadow-md">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>
            Falta conectar Supabase: agrega tu <code>VITE_SUPABASE_URL</code> y{' '}
            <code>VITE_SUPABASE_ANON_KEY</code> en el archivo <code>.env</code>
          </span>
        </div>
      )}

      {/* Disposición Desktop (3 Columnas colapsables con Modo Enfoque) */}
      <div className={`hidden md:flex h-full w-full ${!isSupabaseConfigured ? 'pt-7' : ''}`}>
        {!isFocusMode && !isSidebarCollapsed && (
          <div className="w-56 shrink-0 h-full transition-all duration-200">
            <Sidebar />
          </div>
        )}
        {!isFocusMode && (
          <div className="w-80 shrink-0 h-full transition-all duration-200">
            <NotesList />
          </div>
        )}
        <main className="flex-1 h-full min-w-0">
          <EditorPanel />
        </main>
      </div>

      {/* Disposición Móvil (Muestra 1 columna a la vez según mobileView) */}
      <div className={`flex md:hidden h-full w-full ${!isSupabaseConfigured ? 'pt-7' : ''}`}>
        {mobileView === 'sidebar' && (
          <div className="w-full h-full">
            <Sidebar />
          </div>
        )}
        {mobileView === 'list' && (
          <div className="w-full h-full">
            <NotesList />
          </div>
        )}
        {mobileView === 'editor' && (
          <div className="w-full h-full">
            <EditorPanel />
          </div>
        )}
      </div>

      {/* Overlay de carga inicial */}
      {isLoading && (
        <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-xl bg-gray-900/80 px-3 py-2 text-xs text-white shadow-lg backdrop-blur-sm">
          <div className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
          <span>Sincronizando notas...</span>
        </div>
      )}

      {/* Mensaje de error general si ocurre */}
      {errorMessage && (
        <div className="fixed bottom-4 left-4 z-40 max-w-sm rounded-xl bg-red-600 px-3 py-2 text-xs text-white shadow-lg">
          {errorMessage}
        </div>
      )}

      {/* Modales globales: confirmación, menú contextual, paleta de comandos, bloqueo PIN y colaboración */}
      <ConfirmModal />
      <ContextMenu />
      <CommandPalette />
      <PinLockDialog />
      <ShareModal />
      <InstallPwaBanner />
    </div>
  )
}
