import { create } from 'zustand'
import type { Note } from '@/types/note.types'

interface PinDialogState {
  targetNote: Note | null
  openPinDialog: (note: Note) => void
  closePinDialog: () => void
}

export const usePinDialogStore = create<PinDialogState>((set) => ({
  targetNote: null,
  openPinDialog: (targetNote) => set({ targetNote }),
  closePinDialog: () => set({ targetNote: null }),
}))

