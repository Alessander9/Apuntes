import { useState } from 'react'
import {
  Star,
  Copy,
  Trash2,
  RotateCcw,
  Folder as FolderIcon,
  Check,
  ChevronDown,
  Download,
  Pin,
  Lock,
  Unlock,
  Type,
  Maximize2,
  Minimize2,
  Share2,
  History,
} from 'lucide-react'
import type { Note } from '@/types/note.types'
import { useWorkspaceStore } from '@/stores/workspace.store'
import { useConfirmStore } from '@/stores/confirm.store'
import { useThemeStore, type EditorFont, type EditorWidth } from '@/stores/theme.store'
import { usePinDialogStore } from '@/stores/pinDialog.store'
import { useShareModalStore } from '@/stores/shareModal.store'
import { FolderIconBadge } from '@/components/folders/folderConstants'
import { ExportNoteModal } from './ExportNoteModal'
import { VersionHistoryModal } from './VersionHistoryModal'
import type { NoteVersion } from '@/services/history.service'

interface NoteActionsProps {
  note: Note
}

export function NoteActions({ note }: NoteActionsProps) {
  const {
    folders,
    toggleFavorite,
    togglePin,
    duplicateNote,
    moveToTrash,
    restoreFromTrash,
    deletePermanently,
    moveNoteToFolder,
    updateNoteLocal,
    saveNoteRemote,
  } = useWorkspaceStore()
  const { confirm } = useConfirmStore()
  const {
    editorFont,
    setEditorFont,
    editorWidth,
    setEditorWidth,
    isFocusMode,
    toggleFocusMode,
  } = useThemeStore()
  const { openPinDialog } = usePinDialogStore()
  const { openShareNote } = useShareModalStore()

  const [showFolderMenu, setShowFolderMenu] = useState(false)
  const [showStyleMenu, setShowStyleMenu] = useState(false)
  const [showExportModal, setShowExportModal] = useState(false)
  const [showHistoryModal, setShowHistoryModal] = useState(false)

  const currentFolder = folders.find((f) => f.id === note.folder_id)
  const noteTitle = note.title.trim() || 'Sin título'

  const handleRestoreVersion = async (version: NoteVersion) => {
    updateNoteLocal(note.id, {
      title: version.title,
      content: version.content,
    })
    await saveNoteRemote(note.id, {
      title: version.title,
      content: version.content,
    })
  }

  const handleDuplicate = async () => {
    await duplicateNote(note)
  }

  const handleDelete = async () => {
    if (note.is_deleted) {
      const ok = await confirm({
        title: `¿Eliminar definitivamente "${noteTitle}"?`,
        description:
          'Esta nota y sus imágenes asociadas se eliminarán de forma permanente. Esta acción no se puede deshacer.',
        confirmText: 'Eliminar definitivamente',
        cancelText: 'Cancelar',
        variant: 'danger',
      })
      if (ok) {
        await deletePermanently(note.id)
      }
    } else {
      const ok = await confirm({
        title: `¿Mover "${noteTitle}" a la papelera?`,
        description:
          'La nota se moverá a la papelera y podrás restaurarla cuando quieras desde la sección Papelera.',
        confirmText: 'Mover a la papelera',
        cancelText: 'Cancelar',
        variant: 'warning',
      })
      if (ok) {
        await moveToTrash(note.id)
      }
    }
  }

  const fonts: { id: EditorFont; label: string; sample: string }[] = [
    { id: 'sans', label: 'Sans-serif', sample: 'Moderna' },
    { id: 'serif', label: 'Serif', sample: 'Editorial' },
    { id: 'mono', label: 'Monospace', sample: 'Código' },
  ]

  const widths: { id: EditorWidth; label: string }[] = [
    { id: 'normal', label: 'Estándar' },
    { id: 'wide', label: 'Ancho completo' },
  ]

  return (
    <div className="flex items-center gap-1">
      {note.is_deleted ? (
        <>
          <button
            onClick={() => restoreFromTrash(note.id)}
            className="flex items-center gap-1 rounded-lg border border-gray-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5 text-blue-600" />
            <span>Restaurar</span>
          </button>
          <button
            onClick={handleDelete}
            className="flex items-center gap-1 rounded-lg border border-red-200 dark:border-red-900/60 px-2.5 py-1 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Eliminar definitivamente</span>
          </button>
        </>
      ) : (
        <>
          {/* Selector de Carpeta */}
          <div className="relative">
            <button
              onClick={() => setShowFolderMenu(!showFolderMenu)}
              className="flex items-center gap-1.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1 text-xs text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
            >
              {currentFolder ? (
                currentFolder.cover_url ? (
                  <img src={currentFolder.cover_url} alt="" className="h-3.5 w-3.5 rounded-xs object-cover shrink-0" />
                ) : (
                  <FolderIconBadge
                    iconId={currentFolder.icon}
                    className="h-3.5 w-3.5 shrink-0"
                    style={{ color: currentFolder.color || '#64748b' }}
                  />
                )
              ) : (
                <FolderIcon className="h-3.5 w-3.5 text-gray-400 shrink-0" />
              )}
              <span className="max-w-[100px] truncate">
                {currentFolder ? currentFolder.name : 'Sin carpeta'}
              </span>
              <ChevronDown className="h-3 w-3 text-gray-400" />
            </button>

            {showFolderMenu && (
              <>
                <div
                  className="fixed inset-0 z-20"
                  onClick={() => setShowFolderMenu(false)}
                />
                <div className="absolute right-0 z-30 mt-1 w-48 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 py-1 shadow-xl text-xs">
                  <button
                    onClick={() => {
                      moveNoteToFolder(note.id, null)
                      setShowFolderMenu(false)
                    }}
                    className="flex w-full items-center justify-between px-3 py-1.5 text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-700"
                  >
                    <span>Sin carpeta</span>
                    {!note.folder_id && <Check className="h-3.5 w-3.5 text-blue-600" />}
                  </button>

                  {folders.map((f) => (
                    <button
                      key={f.id}
                      onClick={() => {
                        moveNoteToFolder(note.id, f.id)
                        setShowFolderMenu(false)
                      }}
                      className="flex w-full items-center justify-between px-3 py-1.5 text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-700"
                    >
                      <div className="flex items-center gap-2 truncate">
                        {f.cover_url ? (
                          <img src={f.cover_url} alt="" className="h-3.5 w-3.5 rounded-xs object-cover shrink-0" />
                        ) : (
                          <FolderIconBadge
                            iconId={f.icon}
                            className="h-3.5 w-3.5 shrink-0"
                            style={{ color: f.color || '#64748b' }}
                          />
                        )}
                        <span className="truncate">{f.name}</span>
                      </div>
                      {note.folder_id === f.id && (
                        <Check className="h-3.5 w-3.5 text-blue-600" />
                      )}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Compartir Nota Colaborativa */}
          <button
            onClick={() => openShareNote(note.id)}
            title="Compartir nota para trabajo colaborativo"
            className={`rounded-lg p-1.5 transition-colors ${
              note.is_shared || currentFolder?.is_shared
                ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50'
                : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-600 dark:hover:text-slate-200'
            }`}
          >
            <Share2 className="h-4 w-4" />
          </button>

          {/* Fijar arriba (Pin) */}
          <button
            onClick={() => togglePin(note)}
            title={note.is_pinned ? 'Desfijar nota' : 'Fijar arriba en la lista'}
            className={`rounded-lg p-1.5 transition-colors ${
              note.is_pinned
                ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50'
                : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-600 dark:hover:text-slate-200'
            }`}
          >
            <Pin className="h-4 w-4" />
          </button>

          {/* Favorito */}
          <button
            onClick={() => toggleFavorite(note)}
            title={note.is_favorite ? 'Quitar de favoritos' : 'Marcar como favorita'}
            className={`rounded-lg p-1.5 transition-colors ${note.is_favorite
              ? 'text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/40'
              : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-600 dark:hover:text-slate-200'
              }`}
          >
            <Star className={`h-4 w-4 ${note.is_favorite ? 'fill-amber-500' : ''}`} />
          </button>

          {/* Proteger con PIN */}
          <button
            onClick={() => openPinDialog(note)}
            title={note.lock_pin ? 'Quitar bloqueo PIN' : 'Proteger nota con PIN'}
            className={`rounded-lg p-1.5 transition-colors ${
              note.lock_pin
                ? 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40'
                : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-600 dark:hover:text-slate-200'
            }`}
          >
            {note.lock_pin ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
          </button>

          {/* Personalización de Tipografía y Ancho (Aa) */}
          <div className="relative">
            <button
              onClick={() => setShowStyleMenu(!showStyleMenu)}
              title="Tipografía y ancho de lectura"
              className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-600 dark:hover:text-slate-200 transition-colors"
            >
              <Type className="h-4 w-4" />
            </button>

            {showStyleMenu && (
              <>
                <div
                  className="fixed inset-0 z-20"
                  onClick={() => setShowStyleMenu(false)}
                />
                <div className="absolute right-0 z-30 mt-1 w-56 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 shadow-xl text-xs space-y-3">
                  <div>
                    <span className="block text-[10px] font-semibold uppercase tracking-wider text-gray-400 dark:text-slate-500 mb-1.5">
                      Tipografía
                    </span>
                    <div className="grid grid-cols-3 gap-1">
                      {fonts.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setEditorFont(f.id)}
                          className={`rounded-lg border px-2 py-1.5 text-center transition-all ${
                            editorFont === f.id
                              ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 font-semibold'
                              : 'border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700'
                          }`}
                        >
                          <div className="text-[11px]">{f.label.split('-')[0]}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-[10px] font-semibold uppercase tracking-wider text-gray-400 dark:text-slate-500 mb-1.5">
                      Ancho del documento
                    </span>
                    <div className="grid grid-cols-2 gap-1">
                      {widths.map((w) => (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() => setEditorWidth(w.id)}
                          className={`rounded-lg border px-2 py-1.5 text-center transition-all ${
                            editorWidth === w.id
                              ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 font-semibold'
                              : 'border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700'
                          }`}
                        >
                          {w.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Modo Enfoque (Zen Mode) */}
          <button
            onClick={toggleFocusMode}
            title={isFocusMode ? 'Salir del Modo Enfoque' : 'Modo Enfoque sin distracciones'}
            className={`hidden md:inline-flex rounded-lg p-1.5 transition-colors ${
              isFocusMode
                ? 'text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/50'
                : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-600 dark:hover:text-slate-200'
            }`}
          >
            {isFocusMode ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </button>

          {/* Historial de Versiones (Time Machine) */}
          <button
            onClick={() => setShowHistoryModal(true)}
            title="Historial de versiones y puntos de control (Time Machine)"
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
          >
            <History className="h-4 w-4" />
          </button>

          {/* Exportar Multiformato (PDF, Markdown, HTML) */}
          <button
            onClick={() => setShowExportModal(true)}
            title="Exportar nota (PDF, Markdown, HTML)"
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-600 dark:hover:text-slate-200 transition-colors"
          >
            <Download className="h-4 w-4" />
          </button>

          {/* Duplicar */}
          <button
            onClick={handleDuplicate}
            title="Duplicar nota"
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-600 dark:hover:text-slate-200 transition-colors"
          >
            <Copy className="h-4 w-4" />
          </button>

          {/* Mover a Papelera */}
          <button
            onClick={handleDelete}
            title="Mover a la papelera"
            className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-600 dark:hover:text-red-400 transition-colors"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </>
      )}

      {/* Modal de Exportación Profesional Multiformato */}
      <ExportNoteModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        note={note}
      />

      {/* Modal de Historial de Versiones (Time Machine) */}
      <VersionHistoryModal
        isOpen={showHistoryModal}
        onClose={() => setShowHistoryModal(false)}
        note={note}
        onRestore={handleRestoreVersion}
      />
    </div>
  )
}
