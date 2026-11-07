import { create } from 'zustand'

export interface ConfirmOptions {
  title: string
  description: string
  confirmText?: string
  cancelText?: string
  variant?: 'danger' | 'warning' | 'info'
}

interface ConfirmState {
  isOpen: boolean
  options: ConfirmOptions
  resolve: ((confirmed: boolean) => void) | null
  confirm: (options: ConfirmOptions) => Promise<boolean>
  handleConfirm: () => void
  handleCancel: () => void
}

export const useConfirmStore = create<ConfirmState>((set, get) => ({
  isOpen: false,
  options: {
    title: '',
    description: '',
    confirmText: 'Confirmar',
    cancelText: 'Cancelar',
    variant: 'danger',
  },
  resolve: null,

  confirm: (options) => {
    return new Promise<boolean>((resolve) => {
      set({
        isOpen: true,
        options: {
          confirmText: 'Confirmar',
          cancelText: 'Cancelar',
          variant: 'danger',
          ...options,
        },
        resolve,
      })
    })
  },

  handleConfirm: () => {
    const { resolve } = get()
    set({ isOpen: false, resolve: null })
    if (resolve) resolve(true)
  },

  handleCancel: () => {
    const { resolve } = get()
    set({ isOpen: false, resolve: null })
    if (resolve) resolve(false)
  },
}))

