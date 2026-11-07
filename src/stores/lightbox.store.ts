import { create } from 'zustand'

interface LightboxState {
  isOpen: boolean
  src: string | null
  alt?: string
  openLightbox: (src: string, alt?: string) => void
  closeLightbox: () => void
}

export const useLightboxStore = create<LightboxState>((set) => ({
  isOpen: false,
  src: null,
  alt: undefined,
  openLightbox: (src, alt) => set({ isOpen: true, src, alt }),
  closeLightbox: () => set({ isOpen: false, src: null, alt: undefined }),
}))

