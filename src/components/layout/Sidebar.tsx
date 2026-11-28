import {
  FileText,
  Star,
  Trash2,
  LogOut,
  User,
  Moon,
  Sun,
  Plus,
  StarOff,
  PanelLeftClose,
  Search,
  Users,
  LogIn,
  X,
  Palette,
  Layers,
} from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { useWorkspaceStore } from '@/stores/workspace.store'
import { useAuthStore } from '@/stores/auth.store'
import { useThemeStore, type ThemePalette } from '@/stores/theme.store'
import { useConfirmStore } from '@/stores/confirm.store'
import { useContextMenuStore } from '@/stores/contextMenu.store'
import { useShareModalStore } from '@/stores/shareModal.store'
import { FolderList } from '@/components/folders/FolderList'
import { InstallSidebarItem } from '@/components/pwa/InstallSidebarItem'

export function Sidebar() {
  const {
    filter,
    setFilter,
    notes,
    folders,
    openNoteIds,
    closeAllNotes,
    createNote,
    toggleFavorite,
    deletePermanently,
    setMobileView,
  } = useWorkspaceStore()
  const { user, signOut } = useAuthStore()
  const { theme, toggleTheme, toggleSidebar, setCommandPaletteOpen, palette, setPalette } =
    useThemeStore()
  const { confirm } = useConfirmStore()
  const { openContextMenu } = useContextMenuStore()
  const { openJoinModal } = useShareModalStore()

  const [isPaletteMenuOpen, setIsPaletteMenuOpen] = useState(false)
  const paletteMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (paletteMenuRef.current && !paletteMenuRef.current.contains(event.target as Node)) {
        setIsPaletteMenuOpen(false)
      }
    }
    if (isPaletteMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isPaletteMenuOpen])

  const allNotes = notes.filter((n) => !n.is_deleted)
  const favoriteNotes = notes.filter((n) => !n.is_deleted && n.is_favorite)
  const sharedNotes = notes.filter((n) => {
    if (n.is_deleted) return false
    const pf = folders.find((f) => f.id === n.folder_id)
    return Boolean(n.is_shared || pf?.is_shared)
  })
  const trashNotes = notes.filter((n) => n.is_deleted)

  const handleOpenNotesContextMenu = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    openContextMenu(
      e.clientX,
      e.clientY,
      [
        {
          id: 'open-open-notes',
          label: 'Ver notas abiertas',
          Icon: Layers,
          badge: `${openNoteIds.length}`,
          onClick: () => setFilter({ type: 'open' }),
        },
        ...(openNoteIds.length > 0
          ? [
              {
                id: 'close-all-open',
                label: 'Cerrar todas las notas abiertas',
                Icon: X,
                dividerBefore: true,
                onClick: () => closeAllNotes(),
              },
            ]
          : []),
      ],
      'Notas abiertas'
    )
  }

  const handleAllContextMenu = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    openContextMenu(
      e.clientX,
      e.clientY,
      [
        {
          id: 'open-all',
          label: 'Ver todas las notas',
          Icon: FileText,
          badge: `${allNotes.length}`,
          onClick: () => setFilter({ type: 'all' }),
        },
        {
          id: 'create-note-all',
          label: 'Crear nueva nota',
          Icon: Plus,
          iconColor: '#2563eb',
          dividerBefore: true,
          onClick: async () => {
            setFilter({ type: 'all' })
            await createNote(null)
          },
        },
      ],
      'Todas las notas'
    )
  }

  const handleFavoritesContextMenu = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    openContextMenu(
      e.clientX,
      e.clientY,
      [
        {
          id: 'open-favorites',
          label: 'Ver notas favoritas',
          Icon: Star,
          iconColor: '#eab308',
          badge: `${favoriteNotes.length}`,
          onClick: () => setFilter({ type: 'favorites' }),
        },
        {
          id: 'create-fav-note',
          label: 'Nueva nota favorita',
          Icon: Plus,
          iconColor: '#2563eb',
          dividerBefore: true,
          onClick: async () => {
            setFilter({ type: 'favorites' })
            const created = await createNote(null)
            await toggleFavorite(created)
          },
        },
        ...(favoriteNotes.length > 0
          ? [
              {
                id: 'clear-favorites',
                label: 'Quitar todas de Favoritos',
                Icon: StarOff,
                dividerBefore: true,
                onClick: async () => {
                  const ok = await confirm({
                    title: '¿Quitar todas las notas de Favoritos?',
                    description:
                      'Las notas no se eliminarán, únicamente dejarán de estar marcadas con estrella.',
                    confirmText: 'Quitar de Favoritos',
                    cancelText: 'Cancelar',
                    variant: 'info',
                  })
                  if (ok) {
                    for (const n of favoriteNotes) {
                      await toggleFavorite(n)
                    }
                  }
                },
              },
            ]
          : []),
      ],
      'Favoritos'
    )
  }

  const handleTrashContextMenu = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    openContextMenu(
      e.clientX,
      e.clientY,
      [
        {
          id: 'open-trash',
          label: 'Abrir Papelera',
          Icon: Trash2,
          badge: `${trashNotes.length}`,
          onClick: () => setFilter({ type: 'trash' }),
        },
        ...(trashNotes.length > 0
          ? [
              {
                id: 'empty-trash',
                label: 'Vaciar Papelera permanentemente',
                Icon: Trash2,
                danger: true,
                dividerBefore: true,
                onClick: async () => {
                  const ok = await confirm({
                    title: '¿Vaciar la Papelera?',
                    description: `Se eliminarán definitivamente ${trashNotes.length} nota(s) y sus imágenes asociadas. Esta acción no se puede deshacer.`,
                    confirmText: 'Vaciar Papelera',
                    cancelText: 'Cancelar',
                    variant: 'danger',
                  })
                  if (ok) {
                    for (const n of trashNotes) {
                      await deletePermanently(n.id)
                    }
                  }
                },
              },
            ]
          : []),
      ],
      'Papelera'
    )
  }

  return (
    <aside className="flex h-full w-full flex-col border-r border-border bg-surface-sidebar p-3 select-none transition-colors">
      {/* Brand / Header + Botones Dark Mode y Colapsar */}
      <div className="flex items-center justify-between px-2 py-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white font-bold text-sm shadow-sm">
            N
          </div>
          <span className="font-semibold text-foreground text-base tracking-tight">
            Apuntes
          </span>
        </div>

        <div className="flex items-center gap-0.5">
          {/* Selector de Paletas */}
          <div className="relative" ref={paletteMenuRef}>
            <button
              type="button"
              onClick={() => setIsPaletteMenuOpen(!isPaletteMenuOpen)}
              title="Cambiar tema visual (Midnight, Obsidian, Sepia, Light)"
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-surface-hover hover:text-foreground transition-colors"
            >
              <Palette className="h-4 w-4" />
            </button>

            {isPaletteMenuOpen && (
              <div className="absolute right-0 top-full mt-1 z-50 w-44 rounded-xl border border-border bg-surface-card p-1 shadow-xl text-xs backdrop-blur-md">
                <div className="px-2 py-1 font-semibold text-[10px] uppercase tracking-wider text-muted-foreground">
                  Tema visual
                </div>
                {[
                  { id: 'midnight' as ThemePalette, label: 'Midnight Navy', icon: '🌌' },
                  { id: 'obsidian' as ThemePalette, label: 'Obsidian OLED', icon: '🖤' },
                  { id: 'sepia' as ThemePalette, label: 'Warm Sepia', icon: '📜' },
                  { id: 'light' as ThemePalette, label: 'Paper Light', icon: '☀️' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setPalette(item.id)
                      setIsPaletteMenuOpen(false)
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-2 py-1.5 transition-colors ${
                      palette === item.id
                        ? 'bg-primary text-primary-foreground font-medium'
                        : 'text-foreground hover:bg-surface-hover'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <span>{item.icon}</span>
                      <span>{item.label}</span>
                    </span>
                    {palette === item.id && <span className="text-[10px]">✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Alternar a modo claro' : 'Alternar a modo oscuro'}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-surface-hover hover:text-foreground transition-colors"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={toggleSidebar}
            title="Ocultar barra lateral (Ctrl + \)"
            className="hidden md:inline-flex rounded-lg p-1.5 text-muted-foreground hover:bg-surface-hover hover:text-foreground transition-colors"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setMobileView('list')}
            title="Cerrar menú"
            className="md:hidden rounded-lg p-1.5 text-muted-foreground hover:bg-surface-hover hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Botón rápido de Paleta de Comandos (Ctrl + K) */}
      <button
        type="button"
        onClick={() => setCommandPaletteOpen(true)}
        className="mx-1 mt-1 flex items-center justify-between rounded-xl border border-gray-200/80 dark:border-slate-800 bg-white dark:bg-slate-800/70 px-2.5 py-1.5 text-xs text-gray-400 dark:text-slate-400 hover:border-blue-300 dark:hover:border-slate-700 hover:text-gray-600 dark:hover:text-slate-200 transition-all shadow-2xs"
      >
        <span className="flex items-center gap-2">
          <Search className="h-3.5 w-3.5" />
          <span>Comandos...</span>
        </span>
        <kbd className="rounded bg-gray-100 dark:bg-slate-700 px-1.5 py-0.5 text-[10px] font-medium text-gray-500 dark:text-slate-300">
          Ctrl+K
        </kbd>
      </button>

      {/* Navegación Principal / Biblioteca */}
      <div className="mt-3 flex-1 overflow-y-auto space-y-1">
        <div className="px-2.5 py-1 text-xs font-semibold tracking-wider text-gray-400 dark:text-slate-500 uppercase">
          Biblioteca
        </div>

        <button
          onClick={() => setFilter({ type: 'open' })}
          onContextMenu={handleOpenNotesContextMenu}
          className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors ${
            filter.type === 'open'
              ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold'
              : 'text-gray-600 dark:text-slate-300 hover:bg-gray-100/80 dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          <div className="flex items-center gap-2">
            <Layers
              className={`h-4 w-4 ${
                filter.type === 'open' ? 'text-blue-600 dark:text-blue-400' : 'text-gray-400 dark:text-slate-500'
              }`}
            />
            <span>Notas abiertas</span>
          </div>
          <span
            className={`text-xs px-1.5 py-0.2 rounded-full font-medium ${
              openNoteIds.length > 0
                ? 'bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300'
                : 'text-gray-400 dark:text-slate-500'
            }`}
          >
            {openNoteIds.length}
          </span>
        </button>

        <button
          onClick={() => setFilter({ type: 'all' })}
          onContextMenu={handleAllContextMenu}
          className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors ${
            filter.type === 'all'
              ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
              : 'text-gray-600 dark:text-slate-300 hover:bg-gray-100/80 dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          <div className="flex items-center gap-2">
            <FileText
              className={`h-4 w-4 ${
                filter.type === 'all' ? 'text-blue-600 dark:text-blue-400' : 'text-gray-400 dark:text-slate-500'
              }`}
            />
            <span>Todas</span>
          </div>
          <span className="text-xs text-gray-400 dark:text-slate-500 font-normal">
            {allNotes.length}
          </span>
        </button>

        <button
          onClick={() => setFilter({ type: 'favorites' })}
          onContextMenu={handleFavoritesContextMenu}
          className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors ${
            filter.type === 'favorites'
              ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
              : 'text-gray-600 dark:text-slate-300 hover:bg-gray-100/80 dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          <div className="flex items-center gap-2">
            <Star
              className={`h-4 w-4 ${
                filter.type === 'favorites'
                  ? 'text-amber-500 fill-amber-500'
                  : 'text-gray-400 dark:text-slate-500'
              }`}
            />
            <span>Favoritos</span>
          </div>
          <span className="text-xs text-gray-400 dark:text-slate-500 font-normal">
            {favoriteNotes.length}
          </span>
        </button>

        <button
          onClick={() => setFilter({ type: 'shared' })}
          onContextMenu={(e) => {
            e.preventDefault()
            e.stopPropagation()
            openContextMenu(
              e.clientX,
              e.clientY,
              [
                {
                  id: 'view-shared',
                  label: 'Ver notas colaborativas',
                  Icon: Users,
                  iconColor: '#10b981',
                  badge: `${sharedNotes.length}`,
                  onClick: () => setFilter({ type: 'shared' }),
                },
                {
                  id: 'join-shared',
                  label: 'Unirse con código o enlace...',
                  Icon: LogIn,
                  iconColor: '#2563eb',
                  dividerBefore: true,
                  onClick: () => openJoinModal(),
                },
              ],
              'Colaboración'
            )
          }}
          className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors ${
            filter.type === 'shared'
              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
              : 'text-gray-600 dark:text-slate-300 hover:bg-gray-100/80 dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          <div className="flex items-center gap-2">
            <Users
              className={`h-4 w-4 ${
                filter.type === 'shared'
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-gray-400 dark:text-slate-500'
              }`}
            />
            <span>Compartidas</span>
          </div>
          <span className="text-xs text-gray-400 dark:text-slate-500 font-normal">
            {sharedNotes.length}
          </span>
        </button>

        {/* Botón sutil para unirse a espacio compartido con código */}
        <button
          type="button"
          onClick={openJoinModal}
          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50/70 dark:hover:bg-blue-950/40 transition-colors"
        >
          <LogIn className="h-3.5 w-3.5" />
          <span>Unirse con código o enlace</span>
        </button>

        {/* Lista de Carpetas */}
        <FolderList />

        {/* Botón PWA para Instalar en Móvil o PC */}
        <InstallSidebarItem />

        {/* Papelera */}
        <div className="pt-4">
          <button
            onClick={() => setFilter({ type: 'trash' })}
            onContextMenu={handleTrashContextMenu}
            className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors ${
              filter.type === 'trash'
                ? 'bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300'
                : 'text-gray-600 dark:text-slate-300 hover:bg-gray-100/80 dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <div className="flex items-center gap-2">
              <Trash2
                className={`h-4 w-4 ${
                  filter.type === 'trash' ? 'text-red-600 dark:text-red-400' : 'text-gray-400 dark:text-slate-500'
                }`}
              />
              <span>Papelera</span>
            </div>
            <span className="text-xs text-gray-400 dark:text-slate-500 font-normal">
              {trashCountString(trashNotes.length)}
            </span>
          </button>
        </div>
      </div>

      {/* Footer / Usuario */}
      <div className="mt-auto border-t border-gray-200/80 dark:border-slate-800 pt-3 px-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 truncate">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-200 dark:bg-slate-800 text-gray-600 dark:text-slate-300">
              <User className="h-4 w-4" />
            </div>
            <div className="truncate">
              <p className="text-xs font-medium text-gray-700 dark:text-slate-200 truncate">
                {user?.displayName || user?.email?.split('@')[0] || 'Usuario'}
              </p>
              <p className="text-[10px] text-gray-400 dark:text-slate-500 truncate">
                {user?.email}
              </p>
            </div>
          </div>
          <button
            onClick={() => signOut()}
            title="Cerrar sesión"
            className="rounded-lg p-1.5 text-gray-400 dark:text-slate-500 hover:bg-gray-200 dark:hover:bg-slate-800 hover:text-gray-700 dark:hover:text-slate-200 transition-colors"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  )
}

function trashCountString(count: number) {
  return String(count)
}
