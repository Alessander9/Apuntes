import { create } from 'zustand'
import type { LucideIcon } from 'lucide-react'

export interface ContextMenuItem {
  id: string
  label: string
  Icon?: LucideIcon
  iconId?: string
  iconColor?: string
  danger?: boolean
  dividerBefore?: boolean
  badge?: string
  onClick: () => void
}

interface ContextMenuState {
  isOpen: boolean
  x: number
  y: number
  headerTitle?: string
  items: ContextMenuItem[]
  openContextMenu: (
    x: number,
    y: number,
    items: ContextMenuItem[],
    headerTitle?: string
  ) => void
  closeContextMenu: () => void
}

export const useContextMenuStore = create<ContextMenuState>((set) => ({
  isOpen: false,
  x: 0,
  y: 0,
  headerTitle: undefined,
  items: [],

  openContextMenu: (x, y, items, headerTitle) => {
    // Ajustar coordenadas para que nunca se salga de la pantalla
    const menuWidth = 220
    const menuHeight = Math.min(items.length * 36 + 40, 360)
    const maxX = typeof window !== 'undefined' ? window.innerWidth - menuWidth - 12 : x
    const maxY = typeof window !== 'undefined' ? window.innerHeight - menuHeight - 12 : y

    set({
      isOpen: true,
      x: Math.max(8, Math.min(x, maxX)),
      y: Math.max(8, Math.min(y, maxY)),
      items,
      headerTitle,
    })
  },

  closeContextMenu: () => set({ isOpen: false, items: [], headerTitle: undefined }),
}))

