import { useState, useMemo } from 'react'
import {
  Users,
  Link2,
  Copy,
  Check,
  X,
  UserPlus,
  Globe,
  Shield,
  Trash2,
  FolderOpen,
  FileText,
  Radio,
  LogIn,
} from 'lucide-react'
import { useShareModalStore } from '@/stores/shareModal.store'
import { useWorkspaceStore } from '@/stores/workspace.store'
import { useAuthStore } from '@/stores/auth.store'
import { collaborationService } from '@/services/collaboration.service'
import type { Collaborator, CollaboratorRole } from '@/types/folder.types'

export function ShareModal() {
  const { mode, folderId, noteId, closeShareModal, openJoinModal } = useShareModalStore()
  const {
    folders,
    notes,
    shareFolder,
    shareNote,
    importSharedPackage,
    onlinePeers,
  } = useWorkspaceStore()
  const { user } = useAuthStore()

  const folder = mode === 'folder' ? folders.find((f) => f.id === folderId) : null
  const note = mode === 'note' ? notes.find((n) => n.id === noteId) : null

  const initialShared = Boolean(folder?.is_shared ?? note?.is_shared ?? true)
  const initialRole: CollaboratorRole =
    folder?.shared_role || note?.shared_role || 'editor'
  const initialCollaborators: Collaborator[] =
    folder?.collaborators || note?.collaborators || []

  const [isShared, setIsShared] = useState(initialShared)
  const [role, setRole] = useState<CollaboratorRole>(initialRole)
  const [collaborators, setCollaborators] =
    useState<Collaborator[]>(initialCollaborators)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState<CollaboratorRole>('editor')
  const [copiedLink, setCopiedLink] = useState(false)
  const [copiedCode, setCopiedCode] = useState(false)

  // Estado para pestaña "Unirse a carpeta/nota compartida"
  const [joinInput, setJoinInput] = useState('')
  const [joinMessage, setJoinMessage] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  const targetNotes = useMemo(() => {
    if (mode === 'folder' && folder) {
      return notes.filter((n) => !n.is_deleted && n.folder_id === folder.id)
    }
    if (mode === 'note' && note) {
      return [note]
    }
    return []
  }, [mode, folder, note, notes])

  const shareData = useMemo(() => {
    if (!mode || mode === 'join') return { url: '', code: '' }
    return collaborationService.generateShareLink({
      type: mode,
      role,
      ownerEmail: user?.email || 'alessander@apuntes.app',
      folder: folder || undefined,
      notes: targetNotes,
    })
  }, [mode, role, user?.email, folder, targetNotes])

  if (!mode) return null

  const applyChanges = async (
    nextShared: boolean,
    nextRole: CollaboratorRole,
    nextCollabs: Collaborator[]
  ) => {
    if (mode === 'folder' && folder) {
      await shareFolder(folder.id, {
        is_shared: nextShared,
        shared_role: nextRole,
        collaborators: nextCollabs,
      })
    } else if (mode === 'note' && note) {
      await shareNote(note.id, {
        is_shared: nextShared,
        shared_role: nextRole,
        collaborators: nextCollabs,
      })
    }
  }

  const handleToggleShared = async () => {
    const next = !isShared
    setIsShared(next)
    await applyChanges(next, role, collaborators)
  }

  const handleRoleChange = async (nextRole: CollaboratorRole) => {
    setRole(nextRole)
    setIsShared(true)
    await applyChanges(true, nextRole, collaborators)
  }

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault()
    const cleanEmail = inviteEmail.trim().toLowerCase()
    if (!cleanEmail || !cleanEmail.includes('@')) return

    const exists = collaborators.some((c) => c.email.toLowerCase() === cleanEmail)
    const nextCollabs: Collaborator[] = exists
      ? collaborators.map((c) =>
          c.email.toLowerCase() === cleanEmail ? { ...c, role: inviteRole } : c
        )
      : [
          ...collaborators,
          {
            email: cleanEmail,
            role: inviteRole,
            added_at: new Date().toISOString(),
          },
        ]

    setCollaborators(nextCollabs)
    setIsShared(true)
    setInviteEmail('')
    await applyChanges(true, role, nextCollabs)
  }

  const handleRemoveCollaborator = async (email: string) => {
    const nextCollabs = collaborators.filter((c) => c.email !== email)
    setCollaborators(nextCollabs)
    await applyChanges(isShared, role, nextCollabs)
  }

  const handleCopyLink = async () => {
    await applyChanges(true, role, collaborators)
    setIsShared(true)
    await navigator.clipboard.writeText(shareData.url)
    setCopiedLink(true)
    setTimeout(() => setCopiedLink(false), 2000)
  }

  const handleCopyCode = async () => {
    await applyChanges(true, role, collaborators)
    setIsShared(true)
    await navigator.clipboard.writeText(shareData.code)
    setCopiedCode(true)
    setTimeout(() => setCopiedCode(false), 2000)
  }

  const handleJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!joinInput.trim()) return

    const res = await importSharedPackage(joinInput.trim())
    if (!res) {
      setJoinMessage({
        type: 'error',
        text: 'El enlace o código colaborativo no es válido. Verifica que esté completo.',
      })
      return
    }

    setJoinMessage({
      type: 'success',
      text: `¡Te has unido exitosamente a ${res.type === 'folder' ? 'la carpeta' : 'la nota'} "${res.name}"!`,
    })
    setTimeout(() => {
      closeShareModal()
    }, 1000)
  }

  return (
    <div
      className="fixed inset-0 z-[125] flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-150"
      onClick={closeShareModal}
    >
      <div
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 dark:border-slate-800 pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
              {mode === 'join' ? (
                <LogIn className="h-4 w-4" />
              ) : mode === 'folder' ? (
                <FolderOpen className="h-4 w-4" />
              ) : (
                <FileText className="h-4 w-4" />
              )}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-slate-100">
                {mode === 'join'
                  ? 'Unirse a Carpeta o Nota Compartida'
                  : mode === 'folder'
                  ? `Compartir carpeta "${folder?.name || 'Carpeta'}"`
                  : `Compartir nota "${note?.title || 'Sin título'}"`}
              </h3>
              <p className="text-[11px] text-gray-400 dark:text-slate-400">
                {mode === 'join'
                  ? 'Pega un enlace o código colaborativo para sincronizar en vivo'
                  : mode === 'folder'
                  ? `Incluye automáticamente ${targetNotes.length} nota(s) dentro de esta carpeta`
                  : 'Colaboración en tiempo real mediante enlace o invitación'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeShareModal}
            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {mode === 'join' ? (
          <form onSubmit={handleJoinSubmit} className="mt-4 space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-slate-300 mb-1.5">
                Enlace colaborativo o Código de invitación (`APU-...`)
              </label>
              <textarea
                rows={3}
                autoFocus
                value={joinInput}
                onChange={(e) => {
                  setJoinInput(e.target.value)
                  setJoinMessage(null)
                }}
                placeholder="Pega aquí el enlace (https://.../?collab=...) o código APU-DIR-..."
                className="w-full rounded-xl border border-gray-300 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 p-3 text-xs text-gray-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
              />
            </div>

            {joinMessage && (
              <div
                className={`rounded-xl px-3 py-2 text-xs font-medium ${
                  joinMessage.type === 'success'
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                    : 'bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-300'
                }`}
              >
                {joinMessage.text}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={closeShareModal}
                className="rounded-xl px-4 py-2 text-xs font-medium text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
              >
                <Users className="h-3.5 w-3.5" />
                <span>Sincronizar y Unirse</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-4 space-y-4">
            {/* Invitar colaboradores por correo */}
            <form onSubmit={handleInvite} className="space-y-1.5">
              <label className="block text-xs font-medium text-gray-700 dark:text-slate-300">
                Invitar colaboradores al equipo
              </label>
              <div className="flex gap-2">
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="compañero@correo.com"
                  className="flex-1 rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs text-gray-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
                />
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as CollaboratorRole)}
                  className="rounded-xl border border-gray-300 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs text-gray-700 dark:text-slate-200 focus:outline-none"
                >
                  <option value="editor">Puede editar</option>
                  <option value="viewer">Solo lectura</option>
                </select>
                <button
                  type="submit"
                  className="flex items-center gap-1 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 transition-colors shrink-0"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>Invitar</span>
                </button>
              </div>
            </form>

            {/* Lista de colaboradores invitados */}
            {collaborators.length > 0 && (
              <div className="max-h-32 overflow-y-auto rounded-xl border border-gray-100 dark:border-slate-800 bg-gray-50/60 dark:bg-slate-800/40 p-2 space-y-1.5">
                {collaborators.map((c) => (
                  <div
                    key={c.email}
                    className="flex items-center justify-between rounded-lg bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs shadow-2xs"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900 text-[10px] font-bold text-blue-700 dark:text-blue-300 uppercase">
                        {c.email.slice(0, 2)}
                      </div>
                      <span className="truncate font-medium text-gray-700 dark:text-slate-200">
                        {c.email}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="rounded-md bg-gray-100 dark:bg-slate-700 px-1.5 py-0.5 text-[10px] text-gray-600 dark:text-slate-300">
                        {c.role === 'editor' ? 'Editor' : 'Lector'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveCollaborator(c.email)}
                        className="text-gray-400 hover:text-red-500 transition-colors"
                        title="Quitar acceso"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Acceso mediante enlace colaborativo */}
            <div className="rounded-xl border border-gray-200/80 dark:border-slate-800 bg-gray-50/70 dark:bg-slate-800/50 p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Globe className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <div>
                    <div className="text-xs font-semibold text-gray-800 dark:text-slate-100">
                      Enlace colaborativo en tiempo real
                    </div>
                    <div className="text-[11px] text-gray-400 dark:text-slate-400">
                      Cualquier persona con el enlace puede acceder a{' '}
                      {mode === 'folder' ? 'la carpeta y sus notas' : 'esta nota'}
                    </div>
                  </div>
                </div>

                <select
                  value={role}
                  onChange={(e) => handleRoleChange(e.target.value as CollaboratorRole)}
                  className="rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1 text-xs font-medium text-gray-700 dark:text-slate-200"
                >
                  <option value="editor">Puede editar</option>
                  <option value="viewer">Solo lectura</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition-colors"
                >
                  {copiedLink ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>¡Enlace colaborativo copiado!</span>
                    </>
                  ) : (
                    <>
                      <Link2 className="h-3.5 w-3.5" />
                      <span>Copiar enlace colaborativo</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-medium text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
                >
                  {copiedCode ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                      <span>Código copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copiar código</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Estado de sincronización en vivo y acceso a Unirse */}
            <div className="flex items-center justify-between border-t border-gray-100 dark:border-slate-800 pt-3 text-[11px] text-gray-500 dark:text-slate-400">
              <div className="flex items-center gap-2">
                <Radio className="h-3.5 w-3.5 text-emerald-500 animate-pulse" />
                <span>
                  Sincronización Realtime activa ({Math.max(1, onlinePeers.length)} en línea)
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={openJoinModal}
                  className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
                >
                  ¿Tienes un código? Unirse
                </button>
                {isShared && (
                  <button
                    type="button"
                    onClick={handleToggleShared}
                    className="flex items-center gap-1 text-red-500 hover:underline ml-2"
                  >
                    <Shield className="h-3 w-3" />
                    <span>Dejar de compartir</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

