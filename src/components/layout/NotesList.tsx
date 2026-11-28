import { useState } from 'react'
import {
  Plus,
  Menu,
  Trash2,
  Star,
  FileText,
  PanelLeftOpen,
  ArrowUpDown,
  Check,
  Pin,
  Users,
  Share2,
  LayoutGrid,
  Columns3,
  Rows3,
  List,
  Sparkles,
  X,
  Layers,
} from 'lucide-react'
import { useWorkspaceStore } from '@/stores/workspace.store'
import { useConfirmStore } from '@/stores/confirm.store'
import { useThemeStore } from '@/stores/theme.store'
import { useShareModalStore } from '@/stores/shareModal.store'
import { NoteSearch } from '@/components/notes/NoteSearch'
import { NoteItem } from '@/components/notes/NoteItem'
import { NotesKanbanBoard } from '@/components/notes/NotesKanbanBoard'
import { TemplatePickerModal } from '@/components/notes/TemplatePickerModal'
import { FolderIconBadge } from '@/components/folders/folderConstants'
import type { NoteSortBy } from '@/types/note.types'

export function NotesList() {
  const {
    filter,
    setFilter,
    folders,
    activeNoteId,
    setActiveNoteId,
    closeActiveNote,
    closeAllNotes,
    openNoteIds,
    createNote,
    getFilteredNotes,
    setMobileView,
    deletePermanently,
    sortBy,
    setSortBy,
    viewMode,
    setViewMode,
  } = useWorkspaceStore()
  const { confirm } = useConfirmStore()
  const { isSidebarCollapsed, toggleSidebar } = useThemeStore()
  const { openShareFolder } = useShareModalStore()

  const [showSortMenu, setShowSortMenu] = useState(false)
  const [showViewMenu, setShowViewMenu] = useState(false)
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false)

  const filteredNotes = getFilteredNotes()

  // Determinar el título y el ícono de la vista actual
  let title = 'Todas las notas'
  let Icon = FileText
  let iconColor = '#6b7280'
  const currentFolder =
    filter.type === 'folder' ? folders.find((f) => f.id === filter.folderId) : null

  if (filter.type === 'open') {
    title = 'Notas abiertas'
    Icon = Layers
    iconColor = '#3b82f6'
  } else if (filter.type === 'favorites') {
    title = 'Favoritos'
    Icon = Star
    iconColor = '#eab308'
  } else if (filter.type === 'shared') {
    title = 'Compartidas'
    Icon = Users
    iconColor = '#10b981'
  } else if (filter.type === 'trash') {
    title = 'Papelera'
    Icon = Trash2
    iconColor = '#ef4444'
  } else if (currentFolder) {
    title = currentFolder.name
    iconColor = currentFolder.color || '#3b82f6'
  }

  const handleCreate = async () => {
    await createNote()
  }

  const handleEmptyTrash = async () => {
    const ok = await confirm({
      title: '¿Vaciar la Papelera?',
      description: `Se eliminarán definitivamente ${filteredNotes.length} nota(s) y todas sus imágenes asociadas. Esta acción no se puede deshacer.`,
      confirmText: 'Vaciar Papelera',
      cancelText: 'Cancelar',
      variant: 'danger',
    })
    if (ok) {
      for (const note of filteredNotes) {
        await deletePermanently(note.id)
      }
    }
  }

  const sortOptions: { id: NoteSortBy; label: string }[] = [
    { id: 'updated_desc', label: 'Modificación reciente' },
    { id: 'created_desc', label: 'Fecha de creación' },
    { id: 'title_asc', label: 'Orden alfabético (A–Z)' },
  ]

  const pinnedNotes =
    filter.type !== 'trash' ? filteredNotes.filter((n) => n.is_pinned) : []
  const regularNotes =
    filter.type !== 'trash'
      ? filteredNotes.filter((n) => !n.is_pinned)
      : filteredNotes

  return (
    <div className="flex h-full w-full flex-col border-r border-border bg-surface-sidebar/50 transition-colors">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200/80 dark:border-slate-800 px-3.5 py-3">
        <div className="flex items-center gap-1.5 min-w-0">
          {/* Botón para abrir sidebar en móvil */}
          <button
            onClick={() => setMobileView('sidebar')}
            className="md:hidden rounded-lg p-1 text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Botón para expandir sidebar colapsada en Desktop */}
          {isSidebarCollapsed && (
            <button
              onClick={toggleSidebar}
              title="Mostrar barra lateral (Ctrl + \)"
              className="hidden md:inline-flex rounded-lg p-1 text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          )}

          <div className="flex items-center gap-2 min-w-0">
            {currentFolder ? (
              currentFolder.cover_url ? (
                <div className="h-5 w-5 shrink-0 overflow-hidden rounded-md border border-gray-200/80 dark:border-slate-700 bg-gray-100 dark:bg-slate-800 shadow-xs">
                  <img src={currentFolder.cover_url} alt="" className="h-full w-full object-cover" />
                </div>
              ) : (
                <FolderIconBadge
                  iconId={currentFolder.icon}
                  className="h-4 w-4 shrink-0 transition-colors"
                  style={{ color: iconColor }}
                />
              )
            ) : (
              <Icon className="h-4 w-4 shrink-0 transition-colors" style={{ color: iconColor }} />
            )}
            <h1 className="font-semibold text-gray-800 dark:text-slate-100 text-sm truncate max-w-[130px] md:max-w-[150px]">
              {title}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {/* Botón para compartir la carpeta activa y todas sus notas */}
          {currentFolder && (
            <button
              type="button"
              onClick={() => openShareFolder(currentFolder.id)}
              title="Compartir esta carpeta y todas sus notas"
              className={`rounded-lg p-1.5 transition-colors ${
                currentFolder.is_shared
                  ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60'
                  : 'text-gray-400 dark:text-slate-500 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-emerald-600'
              }`}
            >
              <Share2 className="h-3.5 w-3.5" />
            </button>
          )}

          {/* Selector de ordenamiento */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowSortMenu(!showSortMenu)}
              title="Ordenar notas"
              className="rounded-lg p-1.5 text-gray-400 dark:text-slate-500 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-700 dark:hover:text-slate-200 transition-colors"
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
            </button>

            {showSortMenu && (
              <>
                <div
                  className="fixed inset-0 z-20"
                  onClick={() => setShowSortMenu(false)}
                />
                <div className="absolute right-0 z-30 mt-1 w-48 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 py-1.5 shadow-xl text-xs">
                  <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-gray-400 dark:text-slate-500">
                    Ordenar por
                  </div>
                  {sortOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setSortBy(opt.id)
                        setShowSortMenu(false)
                      }}
                      className="flex w-full items-center justify-between px-3 py-1.5 text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-700/70"
                    >
                      <span>{opt.label}</span>
                      {sortBy === opt.id && (
                        <Check className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                      )}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Selector de modo de vista (Lista, Tarjetas, Kanban, Compacta) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowViewMenu(!showViewMenu)}
              title="Cambiar vista (Lista, Tarjetas, Kanban, Compacta)"
              className="rounded-lg p-1.5 text-gray-400 dark:text-slate-500 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-700 dark:hover:text-slate-200 transition-colors"
            >
              {viewMode === 'list' && <List className="h-3.5 w-3.5" />}
              {viewMode === 'cards' && <LayoutGrid className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />}
              {viewMode === 'kanban' && <Columns3 className="h-3.5 w-3.5 text-purple-600 dark:text-purple-400" />}
              {viewMode === 'compact' && <Rows3 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />}
            </button>

            {showViewMenu && (
              <>
                <div
                  className="fixed inset-0 z-20"
                  onClick={() => setShowViewMenu(false)}
                />
                <div className="absolute right-0 z-30 mt-1 w-44 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 py-1.5 shadow-xl text-xs">
                  <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-gray-400 dark:text-slate-500">
                    Modo de vista
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setViewMode('list')
                      setShowViewMenu(false)
                    }}
                    className="flex w-full items-center justify-between px-3 py-1.5 text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-700/70"
                  >
                    <div className="flex items-center gap-2">
                      <List className="h-3.5 w-3.5" />
                      <span>Lista Estándar</span>
                    </div>
                    {viewMode === 'list' && <Check className="h-3.5 w-3.5 text-blue-600" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setViewMode('cards')
                      setShowViewMenu(false)
                    }}
                    className="flex w-full items-center justify-between px-3 py-1.5 text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-700/70"
                  >
                    <div className="flex items-center gap-2">
                      <LayoutGrid className="h-3.5 w-3.5 text-blue-500" />
                      <span>Tarjetas / Galería</span>
                    </div>
                    {viewMode === 'cards' && <Check className="h-3.5 w-3.5 text-blue-600" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setViewMode('kanban')
                      setShowViewMenu(false)
                    }}
                    className="flex w-full items-center justify-between px-3 py-1.5 text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-700/70"
                  >
                    <div className="flex items-center gap-2">
                      <Columns3 className="h-3.5 w-3.5 text-purple-500" />
                      <span>Tablero Kanban</span>
                    </div>
                    {viewMode === 'kanban' && <Check className="h-3.5 w-3.5 text-blue-600" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setViewMode('compact')
                      setShowViewMenu(false)
                    }}
                    className="flex w-full items-center justify-between px-3 py-1.5 text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-700/70"
                  >
                    <div className="flex items-center gap-2">
                      <Rows3 className="h-3.5 w-3.5 text-emerald-500" />
                      <span>Lista Compacta</span>
                    </div>
                    {viewMode === 'compact' && <Check className="h-3.5 w-3.5 text-blue-600" />}
                  </button>
                </div>
              </>
            )}
          </div>

          {filter.type === 'trash' ? (
            filteredNotes.length > 0 && (
              <button
                onClick={handleEmptyTrash}
                className="text-xs text-red-600 dark:text-red-400 hover:text-red-700 font-medium px-1.5"
              >
                Vaciar
              </button>
            )
          ) : (
            <div className="flex items-center gap-1">
              {filter.type === 'open' && openNoteIds.length > 0 ? (
                <button
                  type="button"
                  onClick={() => closeAllNotes()}
                  title="Cerrar todas las notas abiertas de la columna"
                  aria-label="Cerrar todas las notas abiertas"
                  className="flex items-center gap-1 rounded-lg border border-border bg-surface-card px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-surface-hover hover:text-red-500 transition-colors shadow-2xs cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Cerrar todas</span>
                </button>
              ) : activeNoteId ? (
                <button
                  type="button"
                  onClick={() => closeActiveNote()}
                  title="Cerrar nota activa actual (Esc)"
                  aria-label="Cerrar nota activa"
                  className="flex items-center gap-1 rounded-lg border border-border bg-surface-card px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-surface-hover hover:text-foreground transition-colors shadow-2xs cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Cerrar</span>
                </button>
              ) : null}
              <button
                onClick={handleCreate}
                title="Crear nueva nota en blanco"
                className="flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-medium text-white shadow-sm hover:bg-blue-700 transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Nota</span>
              </button>
              <button
                type="button"
                onClick={() => setIsTemplateModalOpen(true)}
                title="Crear nota desde plantilla (Finanzas, Proyecto, Minuta, Ideas)"
                className="p-1 rounded-lg text-pink-600 dark:text-pink-400 hover:bg-pink-50 dark:hover:bg-pink-950/40 transition-colors"
              >
                <Sparkles className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Selector rápido: Notas Abiertas vs Todas / Carpeta */}
      {filter.type !== 'trash' && (
        <div className="px-3 pt-2">
          <div className="flex items-center rounded-xl bg-surface-card p-1 border border-border shadow-2xs text-xs font-medium">
            <button
              type="button"
              onClick={() => setFilter({ type: 'open' })}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1 px-2 rounded-lg transition-all cursor-pointer ${
                filter.type === 'open'
                  ? 'bg-blue-600 text-white shadow-xs font-semibold'
                  : 'text-muted-foreground hover:text-foreground hover:bg-surface-hover/60'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Abiertas ({openNoteIds.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (filter.type === 'open') {
                  setFilter({ type: 'all' })
                }
              }}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1 px-2 rounded-lg transition-all cursor-pointer ${
                filter.type !== 'open'
                  ? 'bg-blue-600 text-white shadow-xs font-semibold'
                  : 'text-muted-foreground hover:text-foreground hover:bg-surface-hover/60'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span className="truncate max-w-[120px]">
                {currentFolder ? currentFolder.name : 'Todas'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Buscador */}
      <div className="p-3">
        <NoteSearch />
      </div>

      {/* Si está en modo Kanban, mostrar el tablero */}
      {viewMode === 'kanban' ? (
        <div className="flex-1 overflow-hidden">
          <NotesKanbanBoard
            notes={filteredNotes}
            folders={folders}
            activeNoteId={activeNoteId}
            onSelectNote={(id) => {
              if (id === activeNoteId) {
                closeActiveNote()
              } else {
                setActiveNoteId(id)
                setMobileView('editor')
              }
            }}
          />
        </div>
      ) : (
        /* Lista de notas según modo (list, cards, compact) */
        <div
          className={`flex-1 overflow-y-auto px-3 pb-3 ${
            viewMode === 'cards'
              ? 'grid grid-cols-1 gap-2.5 content-start'
              : viewMode === 'compact'
              ? 'space-y-1'
              : 'space-y-1.5'
          }`}
        >
          {filteredNotes.length === 0 ? (
            <div className="col-span-full flex flex-col items-center justify-center h-52 text-center text-muted-foreground p-4">
              {filter.type === 'open' ? (
                <>
                  <div className="h-10 w-10 rounded-2xl bg-surface-card border border-border flex items-center justify-center text-muted-foreground/60 mb-2.5 shadow-2xs">
                    <Layers className="h-5 w-5" />
                  </div>
                  <p className="text-xs font-semibold text-foreground">No tienes notas abiertas</p>
                  <p className="text-[11px] text-muted-foreground mt-1 max-w-[210px] leading-relaxed">
                    Tus notas siguen seguras en sus respectivas carpetas y proyectos.
                  </p>
                  <button
                    type="button"
                    onClick={() => setFilter({ type: 'all' })}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-card px-2.5 py-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:bg-surface-hover transition-colors shadow-2xs cursor-pointer"
                  >
                    <FileText className="h-3 w-3" />
                    <span>Ver todas las notas</span>
                  </button>
                </>
              ) : (
                <>
                  <p className="text-xs font-medium">No hay notas aquí</p>
                  {filter.type !== 'trash' && (
                    <button
                      onClick={handleCreate}
                      className="mt-2 text-xs text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      Crear una nota ahora
                    </button>
                  )}
                </>
              )}
            </div>
          ) : (
            <>
              {pinnedNotes.length > 0 && (
                <div
                  className={`${
                    viewMode === 'cards'
                      ? 'col-span-full grid grid-cols-1 gap-2.5 pb-2'
                      : 'space-y-1 pb-2'
                  }`}
                >
                  <div className="col-span-full flex items-center gap-1 px-1.5 pt-1 text-[10px] font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                    <Pin className="h-2.5 w-2.5 rotate-45" />
                    <span>Fijadas ({pinnedNotes.length})</span>
                  </div>
                  {pinnedNotes.map((note) => (
                    <NoteItem
                      key={note.id}
                      note={note}
                      isActive={note.id === activeNoteId}
                      onSelect={() => {
                        if (note.id === activeNoteId) {
                          closeActiveNote()
                        } else {
                          setActiveNoteId(note.id)
                          setMobileView('editor')
                        }
                      }}
                      variant={viewMode}
                    />
                  ))}
                  {regularNotes.length > 0 && (
                    <div className="col-span-full px-1.5 pt-2 text-[10px] font-semibold uppercase tracking-wider text-gray-400 dark:text-slate-500">
                      Otras notas
                    </div>
                  )}
                </div>
              )}

              {regularNotes.map((note) => (
                <NoteItem
                  key={note.id}
                  note={note}
                  isActive={note.id === activeNoteId}
                  onSelect={() => {
                    if (note.id === activeNoteId) {
                      closeActiveNote()
                    } else {
                      setActiveNoteId(note.id)
                      setMobileView('editor')
                    }
                  }}
                  variant={viewMode}
                />
              ))}
            </>
          )}
        </div>
      )}

      {/* Modal para elegir plantillas rápidas */}
      <TemplatePickerModal
        isOpen={isTemplateModalOpen}
        onClose={() => setIsTemplateModalOpen(false)}
        onSelectTemplate={(tmpl) => createNote(currentFolder?.id, tmpl)}
      />
    </div>
  )
}
