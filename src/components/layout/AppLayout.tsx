import { useEffect, useState, useRef, useCallback } from 'react'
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
  const {
    fetchInitialData,
    mobileView,
    setMobileView,
    createNote,
    isLoading,
    errorMessage,
    viewMode,
    activeNoteId,
    closeActiveNote,
  } = useWorkspaceStore()
  const {
    initTheme,
    isSidebarCollapsed,
    isFocusMode,
    sidebarWidth,
    setSidebarWidth,
    resetSidebarWidth,
    toggleSidebar,
    toggleFocusMode,
    toggleCommandPalette,
  } = useThemeStore()

  const [isResizingSidebar, setIsResizingSidebar] = useState(false)
  const isResizingRef = useRef(false)

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault()
      setIsResizingSidebar(true)
      isResizingRef.current = true
      document.body.style.cursor = 'col-resize'
      document.body.style.userSelect = 'none'

      const handleMouseMove = (moveEvent: MouseEvent) => {
        if (!isResizingRef.current) return
        const maxAllowed = Math.min(480, window.innerWidth * 0.45)
        const newWidth = Math.min(Math.max(moveEvent.clientX, 180), maxAllowed)
        setSidebarWidth(newWidth)
      }

      const handleMouseUp = () => {
        isResizingRef.current = false
        setIsResizingSidebar(false)
        document.body.style.cursor = ''
        document.body.style.userSelect = ''
        window.removeEventListener('mousemove', handleMouseMove)
        window.removeEventListener('mouseup', handleMouseUp)
      }

      window.addEventListener('mousemove', handleMouseMove)
      window.addEventListener('mouseup', handleMouseUp)
    },
    [setSidebarWidth]
  )

  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      if (!e.touches[0]) return
      setIsResizingSidebar(true)
      isResizingRef.current = true

      const handleTouchMove = (moveEvent: TouchEvent) => {
        if (!isResizingRef.current || !moveEvent.touches[0]) return
        const maxAllowed = Math.min(480, window.innerWidth * 0.45)
        const newWidth = Math.min(Math.max(moveEvent.touches[0].clientX, 180), maxAllowed)
        setSidebarWidth(newWidth)
      }

      const handleTouchEnd = () => {
        isResizingRef.current = false
        setIsResizingSidebar(false)
        window.removeEventListener('touchmove', handleTouchMove)
        window.removeEventListener('touchend', handleTouchEnd)
      }

      window.addEventListener('touchmove', handleTouchMove)
      window.addEventListener('touchend', handleTouchEnd)
    },
    [setSidebarWidth]
  )

  const handleKeyDownResizer = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      setSidebarWidth(sidebarWidth - 10)
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      setSidebarWidth(sidebarWidth + 10)
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      resetSidebarWidth()
    }
  }

  useEffect(() => {
    return () => {
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    }
  }, [])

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
      } else if (
        ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'f') ||
        e.key === 'F11'
      ) {
        e.preventDefault()
        toggleFocusMode()
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n') {
        e.preventDefault()
        createNote()
      } else if (e.key === 'Escape') {
        if (isFocusMode) {
          toggleFocusMode()
        } else if (activeNoteId) {
          closeActiveNote()
        } else if (mobileView === 'editor') {
          setMobileView('list')
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [
    mobileView,
    createNote,
    setMobileView,
    toggleCommandPalette,
    toggleSidebar,
    toggleFocusMode,
    isFocusMode,
    activeNoteId,
    closeActiveNote,
  ])

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-surface-app text-foreground transition-colors">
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
          <div
            style={{ width: `${sidebarWidth}px` }}
            className={`shrink-0 h-full relative group/resizer ${
              isResizingSidebar
                ? 'select-none transition-none'
                : 'transition-[width] duration-150 ease-out'
            }`}
          >
            <Sidebar />

            {/* Divisor vertical arrastrable para regular el ancho */}
            <div
              role="separator"
              tabIndex={0}
              aria-orientation="vertical"
              aria-valuenow={sidebarWidth}
              aria-valuemin={180}
              aria-valuemax={480}
              title="Arrastra para cambiar el ancho (Doble clic para restablecer)"
              onMouseDown={handleMouseDown}
              onTouchStart={handleTouchStart}
              onDoubleClick={resetSidebarWidth}
              onKeyDown={handleKeyDownResizer}
              className={`absolute top-0 -right-1.5 w-3 h-full cursor-col-resize z-30 flex items-center justify-center outline-none select-none ${
                isResizingSidebar ? 'cursor-col-resize' : ''
              }`}
            >
              {/* Línea visual interactiva que se resalta */}
              <div
                className={`w-[2px] h-full transition-colors duration-150 ${
                  isResizingSidebar
                    ? 'bg-blue-600 dark:bg-blue-500 shadow-xs'
                    : 'bg-transparent group-hover/resizer:bg-blue-500/80 dark:group-hover/resizer:bg-blue-400/80'
                }`}
              />

              {/* Agarradera / grip central táctil */}
              <div
                className={`absolute top-1/2 -translate-y-1/2 h-8 w-1 rounded-full transition-all duration-150 pointer-events-none ${
                  isResizingSidebar
                    ? 'bg-blue-600 dark:bg-blue-400 opacity-100 scale-y-125'
                    : 'bg-gray-300 dark:bg-slate-600 opacity-0 group-hover/resizer:opacity-100'
                }`}
              />
            </div>
          </div>
        )}
        {!isFocusMode && (
          <div
            className={`${
              viewMode === 'kanban' ? 'flex-1' : 'w-80 shrink-0'
            } h-full transition-all duration-200`}
          >
            <NotesList />
          </div>
        )}
        {!isFocusMode && viewMode !== 'kanban' && (
          <main className="flex-1 h-full min-w-0">
            <EditorPanel />
          </main>
        )}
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
