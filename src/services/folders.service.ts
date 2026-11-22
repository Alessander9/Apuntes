import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { useAuthStore } from '@/stores/auth.store'
import type {
  Folder,
  CreateFolderInput,
  UpdateFolderInput,
  Collaborator,
  CollaboratorRole,
} from '@/types/folder.types'

const LOCAL_STORAGE_KEY = 'apuntes_folders_data'
const LOCAL_META_KEY = 'apuntes_folders_meta'
const SHARED_FOLDERS_KEY = 'apuntes_shared_folders'

type FolderMeta = {
  icon?: string
  color?: string
  cover_url?: string | null
  is_shared?: boolean
  shared_role?: CollaboratorRole
  collaborators?: Collaborator[]
  owner_email?: string
}

export function getSharedFoldersLocal(): Folder[] {
  try {
    const raw = localStorage.getItem(SHARED_FOLDERS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function saveSharedFolderLocal(folder: Folder) {
  try {
    const list = getSharedFoldersLocal()
    const idx = list.findIndex((f) => f.id === folder.id)
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...folder }
    } else {
      list.push(folder)
    }
    localStorage.setItem(SHARED_FOLDERS_KEY, JSON.stringify(list))
  } catch {
    // ignorar
  }
}

function getFolderMetaMap(): Record<string, FolderMeta> {
  try {
    const raw = localStorage.getItem(LOCAL_META_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

function saveFolderMeta(id: string, meta: FolderMeta) {
  try {
    const current = getFolderMetaMap()
    current[id] = { ...current[id], ...meta }
    localStorage.setItem(LOCAL_META_KEY, JSON.stringify(current))
  } catch {
    // ignorar
  }
}

function removeFolderMeta(id: string) {
  try {
    const current = getFolderMetaMap()
    delete current[id]
    localStorage.setItem(LOCAL_META_KEY, JSON.stringify(current))
  } catch {
    // ignorar
  }
}

function generateUUID(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

function getLocalFolders(): Folder[] {
  const metaMap = getFolderMetaMap()
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY)
    if (!raw) {
      const defaultFolders: Folder[] = [
        {
          id: generateUUID(),
          user_id: 'local-user',
          name: 'Proyectos',
          icon: 'briefcase',
          color: '#3b82f6',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        {
          id: generateUUID(),
          user_id: 'local-user',
          name: 'Personal',
          icon: 'heart',
          color: '#ec4899',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ]
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(defaultFolders))
      defaultFolders.forEach((f) => saveFolderMeta(f.id, { icon: f.icon, color: f.color }))
      return defaultFolders
    }
    const parsed: Folder[] = JSON.parse(raw)
    return parsed.map((f) => ({
      ...f,
      icon: f.icon || metaMap[f.id]?.icon || 'folder',
      color: f.color || metaMap[f.id]?.color || '#64748b',
      cover_url: f.cover_url ?? metaMap[f.id]?.cover_url ?? null,
      is_shared: f.is_shared ?? metaMap[f.id]?.is_shared ?? false,
      shared_role: f.shared_role ?? metaMap[f.id]?.shared_role ?? 'editor',
      collaborators: f.collaborators ?? metaMap[f.id]?.collaborators ?? [],
      owner_email: f.owner_email ?? metaMap[f.id]?.owner_email,
    }))
  } catch {
    return []
  }
}

function saveLocalFolders(folders: Folder[]) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(folders))
  } catch (e) {
    console.error('Error al guardar carpetas localmente:', e)
  }
}

async function getActiveUserId(): Promise<string> {
  try {
    const { data: userData } = await supabase.auth.getUser()
    if (userData?.user?.id) return userData.user.id
  } catch {
    // ignorar
  }
  return useAuthStore.getState().user?.id || 'a1704d9d-8be2-42a9-9296-067cbaec960c'
}

export const foldersService = {
  async getFolders(): Promise<Folder[]> {
    const metaMap = getFolderMetaMap()
    const sharedList = getSharedFoldersLocal()

    const mergeWithShared = (ownFolders: Folder[]): Folder[] => {
      const map = new Map<string, Folder>()
      ownFolders.forEach((f) => map.set(f.id, f))
      sharedList.forEach((sf) => {
        if (!map.has(sf.id)) {
          map.set(sf.id, sf)
        } else {
          const existing = map.get(sf.id)!
          map.set(sf.id, {
            ...existing,
            is_shared: true,
            shared_role: sf.shared_role || existing.shared_role || 'editor',
            collaborators: sf.collaborators || existing.collaborators || [],
          })
        }
      })
      return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name))
    }

    if (!isSupabaseConfigured) {
      return mergeWithShared(getLocalFolders())
    }

    try {
      const { data, error } = await supabase
        .from('folders')
        .select('*')
        .order('name', { ascending: true })

      if (error) throw error
      if (data && data.length > 0) {
        const mapped = (data as Folder[]).map((f) => ({
          ...f,
          icon: f.icon || metaMap[f.id]?.icon || 'folder',
          color: f.color || metaMap[f.id]?.color || '#64748b',
          is_shared: f.is_shared ?? metaMap[f.id]?.is_shared ?? false,
          shared_role: f.shared_role ?? metaMap[f.id]?.shared_role ?? 'editor',
          collaborators: f.collaborators ?? metaMap[f.id]?.collaborators ?? [],
          owner_email: f.owner_email ?? metaMap[f.id]?.owner_email,
        }))
        return mergeWithShared(mapped)
      }
      return mergeWithShared(getLocalFolders())
    } catch {
      return mergeWithShared(getLocalFolders())
    }
  },

  async createFolder(input: string | CreateFolderInput): Promise<Folder> {
    const userId = await getActiveUserId()
    const folderName = (typeof input === 'string' ? input : input.name).trim()
    const folderIcon = (typeof input === 'string' ? 'folder' : input.icon) || 'folder'
    const folderColor = (typeof input === 'string' ? '#64748b' : input.color) || '#64748b'
    const folderId = generateUUID()

    const newFolder: Folder = {
      id: folderId,
      user_id: userId,
      name: folderName,
      icon: folderIcon,
      color: folderColor,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    saveFolderMeta(folderId, { icon: folderIcon, color: folderColor })

    const localFolders = getLocalFolders()
    localFolders.push(newFolder)
    saveLocalFolders(localFolders)

    if (isSupabaseConfigured) {
      try {
        // Intento 1: con icon y color
        const { data, error } = await supabase
          .from('folders')
          .insert({
            id: folderId,
            name: folderName,
            icon: folderIcon,
            color: folderColor,
            user_id: userId,
          })
          .select()
          .single()

        if (!error && data) {
          return {
            ...data,
            icon: data.icon || folderIcon,
            color: data.color || folderColor,
          }
        }

        // Intento 2 de compatibilidad: si la BD remota no tiene aún columnas icon/color
        if (error && (error.message?.includes('column') || error.code === 'PGRST204')) {
          const fallbackRes = await supabase
            .from('folders')
            .insert({
              id: folderId,
              name: folderName,
              user_id: userId,
            })
            .select()
            .single()

          if (!fallbackRes.error && fallbackRes.data) {
            return {
              ...fallbackRes.data,
              icon: folderIcon,
              color: folderColor,
            }
          }
        }
      } catch (err) {
        console.warn('Fallback local para carpeta:', err)
      }
    }

    return newFolder
  },

  async updateFolder(id: string, input: string | UpdateFolderInput): Promise<Folder> {
    const folderName = typeof input === 'string' ? input.trim() : input.name?.trim()
    const folderIcon = typeof input === 'object' ? input.icon : undefined
    const folderColor = typeof input === 'object' ? input.color : undefined
    const folderCover = typeof input === 'object' ? input.cover_url : undefined
    const isShared = typeof input === 'object' ? input.is_shared : undefined
    const sharedRole = typeof input === 'object' ? input.shared_role : undefined
    const collaborators = typeof input === 'object' ? input.collaborators : undefined

    const metaMap = getFolderMetaMap()
    const updatedMeta: FolderMeta = {
      icon: folderIcon || metaMap[id]?.icon || 'folder',
      color: folderColor || metaMap[id]?.color || '#64748b',
      cover_url: folderCover !== undefined ? folderCover : metaMap[id]?.cover_url,
      is_shared: isShared !== undefined ? isShared : metaMap[id]?.is_shared,
      shared_role: sharedRole !== undefined ? sharedRole : metaMap[id]?.shared_role,
      collaborators: collaborators !== undefined ? collaborators : metaMap[id]?.collaborators,
    }
    saveFolderMeta(id, updatedMeta)

    const localFolders = getLocalFolders()
    const folder = localFolders.find((f) => f.id === id)
    if (folder) {
      if (folderName) folder.name = folderName
      if (folderIcon) folder.icon = folderIcon
      if (folderColor) folder.color = folderColor
      if (folderCover !== undefined) folder.cover_url = folderCover
      folder.updated_at = new Date().toISOString()
      saveLocalFolders(localFolders)
    }

    if (isSupabaseConfigured) {
      try {
        const payload: Record<string, any> = {
          updated_at: new Date().toISOString(),
        }
        if (folderName) payload.name = folderName
        if (folderIcon) payload.icon = folderIcon
        if (folderColor) payload.color = folderColor

        const { data, error } = await supabase
          .from('folders')
          .update(payload)
          .eq('id', id)
          .select()
          .single()

        if (!error && data) {
          return {
            ...data,
            icon: data.icon || updatedMeta.icon,
            color: data.color || updatedMeta.color,
            is_shared: updatedMeta.is_shared ?? false,
            shared_role: updatedMeta.shared_role ?? 'editor',
            collaborators: updatedMeta.collaborators ?? [],
          }
        }

        // Intento 2 de compatibilidad: solo nombre
        if (error && (error.message?.includes('column') || error.code === 'PGRST204')) {
          const fallbackRes = await supabase
            .from('folders')
            .update({
              name: folderName || folder?.name,
              updated_at: new Date().toISOString(),
            })
            .eq('id', id)
            .select()
            .single()

          if (!fallbackRes.error && fallbackRes.data) {
            return {
              ...fallbackRes.data,
              icon: updatedMeta.icon,
              color: updatedMeta.color,
              is_shared: updatedMeta.is_shared ?? false,
              shared_role: updatedMeta.shared_role ?? 'editor',
              collaborators: updatedMeta.collaborators ?? [],
            }
          }
        }
      } catch (err) {
        console.warn('Fallback local para updateFolder:', err)
      }
    }

    return (
      folder
        ? {
            ...folder,
            icon: updatedMeta.icon,
            color: updatedMeta.color,
            is_shared: updatedMeta.is_shared ?? false,
            shared_role: updatedMeta.shared_role ?? 'editor',
            collaborators: updatedMeta.collaborators ?? [],
          }
        : {
            id,
            user_id: 'user',
            name: folderName || 'Carpeta',
            icon: updatedMeta.icon,
            color: updatedMeta.color,
            is_shared: updatedMeta.is_shared ?? false,
            shared_role: updatedMeta.shared_role ?? 'editor',
            collaborators: updatedMeta.collaborators ?? [],
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          }
    )
  },

  async deleteFolder(id: string): Promise<void> {
    removeFolderMeta(id)
    const localFolders = getLocalFolders()
    saveLocalFolders(localFolders.filter((f) => f.id !== id))

    if (isSupabaseConfigured) {
      try {
        await supabase
          .from('notes')
          .update({ folder_id: null, updated_at: new Date().toISOString() })
          .eq('folder_id', id)

        await supabase.from('folders').delete().eq('id', id)
      } catch (err) {
        console.warn('Error al eliminar carpeta en Supabase:', err)
      }
    }
  },
}
