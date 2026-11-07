import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import type { Folder, CollaboratorRole } from '@/types/folder.types'
import type { Note } from '@/types/note.types'
import { saveSharedFolderLocal } from './folders.service'
import { saveSharedNoteLocal } from './notes.service'

export interface SharePayload {
  v: 1
  type: 'folder' | 'note'
  role: CollaboratorRole
  ownerEmail?: string
  folder?: Folder
  notes: Note[]
}

export interface OnlinePeer {
  userId: string
  email: string
  activeNoteId?: string | null
  activeFolderId?: string | null
  onlineAt: string
}

type NoteSyncHandler = (note: Note) => void
type FolderSyncHandler = (folder: Folder, notes: Note[]) => void
type PeersChangeHandler = (peers: OnlinePeer[]) => void

let realtimeChannel: ReturnType<typeof supabase.channel> | null = null
let localBroadcast: BroadcastChannel | null = null
let onNoteSyncCallback: NoteSyncHandler | null = null
let onFolderSyncCallback: FolderSyncHandler | null = null
let onPeersChangeCallback: PeersChangeHandler | null = null
let currentClientId = `peer-${Math.random().toString(36).slice(2, 9)}`

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str)
  let binary = ''
  bytes.forEach((b) => {
    binary += String.fromCharCode(b)
  })
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(b64url: string): string {
  let b64 = b64url.replace(/-/g, '+').replace(/_/g, '/')
  while (b64.length % 4) {
    b64 += '='
  }
  const binary = atob(b64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return new TextDecoder().decode(bytes)
}

export const collaborationService = {
  /**
   * Genera un enlace colaborativo autocontenido y sincronizado en tiempo real
   * para compartir una carpeta (con todas sus notas) o una nota individual.
   */
  generateShareLink(params: {
    type: 'folder' | 'note'
    role: CollaboratorRole
    ownerEmail?: string
    folder?: Folder
    notes: Note[]
  }): { url: string; code: string } {
    const payload: SharePayload = {
      v: 1,
      type: params.type,
      role: params.role,
      ownerEmail: params.ownerEmail,
      folder: params.folder
        ? {
            ...params.folder,
            is_shared: true,
            shared_role: params.role,
            owner_email: params.ownerEmail,
          }
        : undefined,
      notes: params.notes.map((n) => ({
        ...n,
        is_shared: true,
        shared_role: params.role,
      })),
    }

    const encoded = toBase64Url(JSON.stringify(payload))
    const origin =
      typeof window !== 'undefined' ? window.location.origin : 'https://apuntes-three.vercel.app'
    const url = `${origin}/?collab=${encoded}`
    const targetId = params.type === 'folder' ? params.folder?.id : params.notes[0]?.id
    const shortPrefix = params.type === 'folder' ? 'APU-DIR' : 'APU-DOC'
    const code = `${shortPrefix}-${(targetId || '').slice(0, 8).toUpperCase()}:${encoded}`

    return { url, code }
  },

  /**
   * Decodifica e importa un enlace o código colaborativo (?collab=...)
   */
  importFromShareInput(input: string): SharePayload | null {
    try {
      let token = input.trim()
      if (token.includes('?collab=')) {
        const urlObj = new URL(token)
        token = urlObj.searchParams.get('collab') || ''
      } else if (token.startsWith('APU-') && token.includes(':')) {
        token = token.split(':')[1] || ''
      }

      if (!token) return null
      const decodedJson = fromBase64Url(token)
      const parsed = JSON.parse(decodedJson) as SharePayload
      if (!parsed || parsed.v !== 1 || !Array.isArray(parsed.notes)) {
        return null
      }

      if (parsed.folder) {
        const sharedFolder: Folder = {
          ...parsed.folder,
          is_shared: true,
          shared_role: parsed.role || 'editor',
          owner_email: parsed.ownerEmail,
        }
        saveSharedFolderLocal(sharedFolder)
      }

      parsed.notes.forEach((n) => {
        const sharedNote: Note = {
          ...n,
          is_shared: true,
          shared_role: parsed.role || 'editor',
        }
        saveSharedNoteLocal(sharedNote)
      })

      return parsed
    } catch (e) {
      console.warn('No se pudo decodificar el paquete colaborativo:', e)
      return null
    }
  },

  /**
   * Inicializa la conexión en tiempo real (Supabase Realtime + BroadcastChannel local)
   */
  initRealtime(options: {
    userEmail: string
    onNoteSync: NoteSyncHandler
    onFolderSync: FolderSyncHandler
    onPeersChange: PeersChangeHandler
  }) {
    onNoteSyncCallback = options.onNoteSync
    onFolderSyncCallback = options.onFolderSync
    onPeersChangeCallback = options.onPeersChange

    // 1. Canal local entre pestañas/ventanas del navegador (0ms latencia)
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window && !localBroadcast) {
      localBroadcast = new BroadcastChannel('apuntes_collab_local_v1')
      localBroadcast.onmessage = (event) => {
        const data = event.data
        if (!data || data.senderId === currentClientId) return
        if (data.event === 'note:sync' && data.note) {
          saveSharedNoteLocal(data.note)
          onNoteSyncCallback?.(data.note)
        } else if (data.event === 'folder:sync' && data.folder) {
          saveSharedFolderLocal(data.folder)
          ;(data.notes || []).forEach((n: Note) => saveSharedNoteLocal(n))
          onFolderSyncCallback?.(data.folder, data.notes || [])
        }
      }
    }

    // 2. Canal global de Supabase Realtime (Broadcast + Presence)
    if (isSupabaseConfigured && !realtimeChannel) {
      realtimeChannel = supabase.channel('apuntes-collab-global-v1', {
        config: {
          broadcast: { self: false },
          presence: { key: currentClientId },
        },
      })

      realtimeChannel
        .on('broadcast', { event: 'note:sync' }, ({ payload }) => {
          if (!payload || payload.senderId === currentClientId) return
          if (payload.note) {
            saveSharedNoteLocal(payload.note)
            onNoteSyncCallback?.(payload.note)
          }
        })
        .on('broadcast', { event: 'folder:sync' }, ({ payload }) => {
          if (!payload || payload.senderId === currentClientId) return
          if (payload.folder) {
            saveSharedFolderLocal(payload.folder)
            ;(payload.notes || []).forEach((n: Note) => saveSharedNoteLocal(n))
            onFolderSyncCallback?.(payload.folder, payload.notes || [])
          }
        })
        .on('presence', { event: 'sync' }, () => {
          if (!realtimeChannel) return
          const state = realtimeChannel.presenceState()
          const peers: OnlinePeer[] = []
          Object.values(state).forEach((presences: any) => {
            if (Array.isArray(presences)) {
              presences.forEach((p) => {
                if (p && p.email) {
                  peers.push({
                    userId: p.userId || currentClientId,
                    email: p.email,
                    activeNoteId: p.activeNoteId,
                    activeFolderId: p.activeFolderId,
                    onlineAt: p.onlineAt || new Date().toISOString(),
                  })
                }
              })
            }
          })
          onPeersChangeCallback?.(peers)
        })
        .subscribe(async (status) => {
          if (status === 'SUBSCRIBED' && realtimeChannel) {
            await realtimeChannel.track({
              userId: currentClientId,
              email: options.userEmail || 'colaborador@apuntes.app',
              onlineAt: new Date().toISOString(),
            })
          }
        })
    }
  },

  /**
   * Emite una actualización en vivo de una nota compartida a todos los colaboradores
   */
  broadcastNoteSync(note: Note) {
    saveSharedNoteLocal(note)

    if (localBroadcast) {
      try {
        localBroadcast.postMessage({
          event: 'note:sync',
          senderId: currentClientId,
          note,
        })
      } catch {
        // ignorar
      }
    }

    if (realtimeChannel) {
      realtimeChannel
        .send({
          type: 'broadcast',
          event: 'note:sync',
          payload: {
            senderId: currentClientId,
            note,
          },
        })
        .catch(() => {})
    }
  },

  /**
   * Emite una carpeta compartida y todas sus notas a todos los colaboradores conectados
   */
  broadcastFolderSync(folder: Folder, notes: Note[]) {
    saveSharedFolderLocal(folder)
    notes.forEach((n) => saveSharedNoteLocal(n))

    if (localBroadcast) {
      try {
        localBroadcast.postMessage({
          event: 'folder:sync',
          senderId: currentClientId,
          folder,
          notes,
        })
      } catch {
        // ignorar
      }
    }

    if (realtimeChannel) {
      realtimeChannel
        .send({
          type: 'broadcast',
          event: 'folder:sync',
          payload: {
            senderId: currentClientId,
            folder,
            notes,
          },
        })
        .catch(() => {})
    }
  },
}

