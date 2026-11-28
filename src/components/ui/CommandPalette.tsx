import { useEffect, useState, useMemo } from 'react'
import {
  Search,
  Plus,
  FileText,
  Star,
  Trash2,
  Moon,
  Sun,
  Maximize2,
  PanelLeft,
  Pin,
  Lock,
  CornerDownLeft,
  Users,
  LogIn,
  Palette,
  X,
  Layers,
} from 'lucide-react'
import { useThemeStore } from '@/stores/theme.store'
import { useWorkspaceStore } from '@/stores/workspace.store'
import { useShareModalStore } from '@/stores/shareModal.store'
import { FolderIconBadge } from '@/components/folders/folderConstants'

interface PaletteItem {
  id: string
  category: 'Acciones rápidas' | 'Carpetas' | 'Notas'
  label: string
  subtitle?: string
  icon: React.ReactNode
  onSelect: () => void
}

export function CommandPalette() {
  const {
    isCommandPaletteOpen,
    setCommandPaletteOpen,
    theme,
    toggleTheme,
    palette,
    setPalette,
    isFocusMode,
    toggleFocusMode,
    isSidebarCollapsed,
    toggleSidebar,
  } = useThemeStore()

  const {
    notes,
    folders,
    createNote,
    setFilter,
    setActiveNoteId,
    activeNoteId,
    openNoteIds,
    closeActiveNote,
    closeAllNotes,
  } = useWorkspaceStore()
  const { openJoinModal } = useShareModalStore()

  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)

  const items = useMemo<PaletteItem[]>(() => {
    const q = query.toLowerCase().trim()

    const actions: PaletteItem[] = [
      {
        id: 'act-new-note',
        category: 'Acciones rápidas',
        label: 'Crear nueva nota',
        subtitle: 'Ctrl + N',
        icon: <Plus className="h-4 w-4 text-blue-600" />,
        onSelect: () => {
          createNote()
          setCommandPaletteOpen(false)
        },
      },
      ...(activeNoteId
        ? [
            {
              id: 'act-close-note',
              category: 'Acciones rápidas' as const,
              label: 'Cerrar nota actual',
              subtitle: 'Esc',
              icon: <X className="h-4 w-4 text-gray-500" />,
              onSelect: () => {
                closeActiveNote()
                setCommandPaletteOpen(false)
              },
            },
          ]
        : []),
      ...(openNoteIds.length > 1
        ? [
            {
              id: 'act-close-all-notes',
              category: 'Acciones rápidas' as const,
              label: 'Cerrar todas las notas abiertas',
              subtitle: `${openNoteIds.length} pestañas abiertas`,
              icon: <X className="h-4 w-4 text-red-500" />,
              onSelect: () => {
                closeAllNotes()
                setCommandPaletteOpen(false)
              },
            },
          ]
        : []),
      {
        id: 'act-join-collab',
        category: 'Acciones rápidas',
        label: 'Unirse a carpeta o nota compartida',
        subtitle: 'Ingresar código o enlace colaborativo',
        icon: <LogIn className="h-4 w-4 text-emerald-600" />,
        onSelect: () => {
          setCommandPaletteOpen(false)
          openJoinModal()
        },
      },
      {
        id: 'act-shared-view',
        category: 'Acciones rápidas',
        label: 'Ver carpetas y notas compartidas',
        subtitle: 'Colaboración en equipo',
        icon: <Users className="h-4 w-4 text-emerald-500" />,
        onSelect: () => {
          setFilter({ type: 'shared' })
          setCommandPaletteOpen(false)
        },
      },
      {
        id: 'act-focus-mode',
        category: 'Acciones rápidas',
        label: isFocusMode ? 'Salir del Modo Enfoque' : 'Activar Modo Enfoque (Zen)',
        subtitle: 'Pantalla completa sin distracciones',
        icon: <Maximize2 className="h-4 w-4 text-purple-500" />,
        onSelect: () => {
          toggleFocusMode()
          setCommandPaletteOpen(false)
        },
      },
      {
        id: 'act-sidebar',
        category: 'Acciones rápidas',
        label: isSidebarCollapsed ? 'Mostrar barra lateral' : 'Ocultar barra lateral',
        subtitle: 'Ctrl + \\',
        icon: <PanelLeft className="h-4 w-4 text-indigo-500" />,
        onSelect: () => {
          toggleSidebar()
          setCommandPaletteOpen(false)
        },
      },
      {
        id: 'act-theme',
        category: 'Acciones rápidas',
        label: theme === 'dark' ? 'Alternar a Modo Claro' : 'Alternar a Modo Oscuro',
        subtitle: `Tema actual: ${palette.toUpperCase()}`,
        icon:
          theme === 'dark' ? (
            <Sun className="h-4 w-4 text-amber-400" />
          ) : (
            <Moon className="h-4 w-4 text-slate-600" />
          ),
        onSelect: () => {
          toggleTheme()
          setCommandPaletteOpen(false)
        },
      },
      {
        id: 'act-palette-midnight',
        category: 'Acciones rápidas',
        label: 'Tema: Midnight Navy',
        subtitle: 'Azul nocturno moderno y elegante',
        icon: <Palette className="h-4 w-4 text-blue-400" />,
        onSelect: () => {
          setPalette('midnight')
          setCommandPaletteOpen(false)
        },
      },
      {
        id: 'act-palette-obsidian',
        category: 'Acciones rápidas',
        label: 'Tema: Obsidian OLED',
        subtitle: 'Negro puro para pantallas OLED y máximo contraste',
        icon: <Palette className="h-4 w-4 text-zinc-400" />,
        onSelect: () => {
          setPalette('obsidian')
          setCommandPaletteOpen(false)
        },
      },
      {
        id: 'act-palette-sepia',
        category: 'Acciones rápidas',
        label: 'Tema: Warm Sepia',
        subtitle: 'Tono crema cálido editorial para lectura relajada',
        icon: <Palette className="h-4 w-4 text-amber-600" />,
        onSelect: () => {
          setPalette('sepia')
          setCommandPaletteOpen(false)
        },
      },
      {
        id: 'act-palette-light',
        category: 'Acciones rápidas',
        label: 'Tema: Paper Clean Light',
        subtitle: 'Blanco minimalista nítido estilo Apple Notes',
        icon: <Sun className="h-4 w-4 text-amber-500" />,
        onSelect: () => {
          setPalette('light')
          setCommandPaletteOpen(false)
        },
      },
      {
        id: 'act-open-notes',
        category: 'Acciones rápidas',
        label: `Ver Notas abiertas (${openNoteIds.length})`,
        icon: <Layers className="h-4 w-4 text-blue-500" />,
        onSelect: () => {
          setFilter({ type: 'open' })
          setCommandPaletteOpen(false)
        },
      },
      {
        id: 'act-all',
        category: 'Acciones rápidas',
        label: 'Ir a Todas las notas',
        icon: <FileText className="h-4 w-4 text-gray-500" />,
        onSelect: () => {
          setFilter({ type: 'all' })
          setCommandPaletteOpen(false)
        },
      },
      {
        id: 'act-favs',
        category: 'Acciones rápidas',
        label: 'Ir a Favoritos',
        icon: <Star className="h-4 w-4 text-amber-500" />,
        onSelect: () => {
          setFilter({ type: 'favorites' })
          setCommandPaletteOpen(false)
        },
      },
      {
        id: 'act-trash',
        category: 'Acciones rápidas',
        label: 'Ir a Papelera',
        icon: <Trash2 className="h-4 w-4 text-red-500" />,
        onSelect: () => {
          setFilter({ type: 'trash' })
          setCommandPaletteOpen(false)
        },
      },
    ]

    const folderItems: PaletteItem[] = folders.map((f) => ({
      id: `folder-${f.id}`,
      category: 'Carpetas',
      label: f.name,
      subtitle: 'Abrir carpeta',
      icon: (
        <FolderIconBadge
          iconId={f.icon}
          className="h-4 w-4"
          style={{ color: f.color || '#3b82f6' }}
        />
      ),
      onSelect: () => {
        setFilter({ type: 'folder', folderId: f.id })
        setCommandPaletteOpen(false)
      },
    }))

    const noteItems: PaletteItem[] = notes
      .filter((n) => !n.is_deleted)
      .map((n) => {
        const folder = folders.find((f) => f.id === n.folder_id)
        const tagsStr = (n.tags || []).map((t) => `#${t}`).join(' ')
        return {
          id: `note-${n.id}`,
          category: 'Notas',
          label: n.title.trim() || 'Sin título',
          subtitle: [folder?.name, tagsStr].filter(Boolean).join(' • ') || 'Nota',
          icon: n.lock_pin ? (
            <Lock className="h-4 w-4 text-amber-500" />
          ) : n.is_pinned ? (
            <Pin className="h-4 w-4 text-blue-500" />
          ) : (
            <FileText className="h-4 w-4 text-gray-400" />
          ),
          onSelect: () => {
            setActiveNoteId(n.id)
            setCommandPaletteOpen(false)
          },
        }
      })

    const all = [...actions, ...folderItems, ...noteItems]
    if (!q) return all.slice(0, 18)

    return all.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        (item.subtitle && item.subtitle.toLowerCase().includes(q)) ||
        item.category.toLowerCase().includes(q)
    )
  }, [
    query,
    isFocusMode,
    isSidebarCollapsed,
    theme,
    palette,
    setPalette,
    folders,
    notes,
    createNote,
    setCommandPaletteOpen,
    toggleFocusMode,
    toggleSidebar,
    toggleTheme,
    setFilter,
    setActiveNoteId,
    openJoinModal,
    activeNoteId,
    openNoteIds,
    closeActiveNote,
    closeAllNotes,
  ])

  useEffect(() => {
    if (!isCommandPaletteOpen) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        setCommandPaletteOpen(false)
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex((prev) => (items.length ? (prev + 1) % items.length : 0))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex((prev) =>
          items.length ? (prev - 1 + items.length) % items.length : 0
        )
      } else if (e.key === 'Enter' && items[selectedIndex]) {
        e.preventDefault()
        items[selectedIndex].onSelect()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isCommandPaletteOpen, items, selectedIndex, setCommandPaletteOpen])

  if (!isCommandPaletteOpen) return null

  return (
    <div
      className="fixed inset-0 z-[120] flex items-start justify-center bg-black/50 backdrop-blur-xs pt-[12vh] p-4 animate-in fade-in duration-150"
      onClick={() => setCommandPaletteOpen(false)}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Buscador superior */}
        <div className="flex items-center gap-3 border-b border-gray-100 dark:border-slate-800 px-4 py-3">
          <Search className="h-4 w-4 text-gray-400 dark:text-slate-500 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setSelectedIndex(0)
            }}
            placeholder="Buscar notas, carpetas o ejecutar un comando..."
            className="w-full bg-transparent text-sm text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none"
          />
          <kbd className="hidden sm:inline-block rounded bg-gray-100 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium text-gray-500 dark:text-slate-400">
            ESC
          </kbd>
        </div>

        {/* Lista de resultados */}
        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {items.length === 0 ? (
            <div className="py-8 text-center text-xs text-gray-400 dark:text-slate-500">
              No se encontraron comandos ni notas para "{query}"
            </div>
          ) : (
            items.map((item, idx) => {
              const isSelected = idx === selectedIndex
              const showHeader =
                idx === 0 || items[idx - 1].category !== item.category

              return (
                <div key={item.id}>
                  {showHeader && (
                    <div className="px-2.5 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-gray-400 dark:text-slate-500">
                      {item.category}
                    </div>
                  )}
                  <button
                    type="button"
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={item.onSelect}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                      isSelected
                        ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                        : 'text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="shrink-0">{item.icon}</span>
                      <span className="font-medium truncate">{item.label}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 ml-2">
                      {item.subtitle && (
                        <span className="text-[11px] text-gray-400 dark:text-slate-500 truncate max-w-[160px]">
                          {item.subtitle}
                        </span>
                      )}
                      {isSelected && (
                        <CornerDownLeft className="h-3 w-3 text-blue-500 dark:text-blue-400" />
                      )}
                    </div>
                  </button>
                </div>
              )
            })
          )}
        </div>

        {/* Footer de ayuda */}
        <div className="flex items-center justify-between border-t border-gray-100 dark:border-slate-800 bg-gray-50/60 dark:bg-slate-900/90 px-4 py-2 text-[10px] text-gray-400 dark:text-slate-500">
          <span>Usa ↑↓ para navegar y Enter para seleccionar</span>
          <span>Ctrl + K</span>
        </div>
      </div>
    </div>
  )
}

