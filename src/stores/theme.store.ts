import { create } from 'zustand'

export type ThemeMode = 'light' | 'dark'
export type EditorFont = 'sans' | 'serif' | 'mono'
export type EditorWidth = 'normal' | 'wide'

const THEME_STORAGE_KEY = 'apuntes_theme_mode'
const EDITOR_PREFS_KEY = 'apuntes_editor_prefs'
const SIDEBAR_WIDTH_KEY = 'apuntes_sidebar_width'
export const DEFAULT_SIDEBAR_WIDTH = 240
export const MIN_SIDEBAR_WIDTH = 180
export const MAX_SIDEBAR_WIDTH = 480

function getInitialSidebarWidth(): number {
  try {
    const saved = localStorage.getItem(SIDEBAR_WIDTH_KEY)
    if (saved) {
      const parsed = parseInt(saved, 10)
      if (!isNaN(parsed) && parsed >= MIN_SIDEBAR_WIDTH && parsed <= MAX_SIDEBAR_WIDTH) {
        return parsed
      }
    }
  } catch {
    // ignorar
  }
  return DEFAULT_SIDEBAR_WIDTH
}

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY) as ThemeMode | null
    if (saved === 'dark' || saved === 'light') {
      return saved
    }
  } catch {
    // ignorar
  }
  return 'light'
}

function getInitialPrefs(): { font: EditorFont; width: EditorWidth } {
  try {
    const raw = localStorage.getItem(EDITOR_PREFS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      return {
        font: parsed.font || 'sans',
        width: parsed.width || 'normal',
      }
    }
  } catch {
    // ignorar
  }
  return { font: 'sans', width: 'normal' }
}

function applyThemeToDOM(theme: ThemeMode) {
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }
}

interface ThemeState {
  theme: ThemeMode
  editorFont: EditorFont
  editorWidth: EditorWidth
  isSidebarCollapsed: boolean
  isFocusMode: boolean
  isCommandPaletteOpen: boolean
  sidebarWidth: number

  toggleTheme: () => void
  setTheme: (theme: ThemeMode) => void
  initTheme: () => void

  setEditorFont: (font: EditorFont) => void
  setEditorWidth: (width: EditorWidth) => void
  toggleSidebar: () => void
  setSidebarCollapsed: (collapsed: boolean) => void
  setSidebarWidth: (width: number) => void
  resetSidebarWidth: () => void
  toggleFocusMode: () => void
  setFocusMode: (focus: boolean) => void
  setCommandPaletteOpen: (open: boolean) => void
  toggleCommandPalette: () => void
}

export const useThemeStore = create<ThemeState>((set, get) => {
  const prefs = getInitialPrefs()

  return {
    theme: getInitialTheme(),
    editorFont: prefs.font,
    editorWidth: prefs.width,
    isSidebarCollapsed: false,
    isFocusMode: false,
    isCommandPaletteOpen: false,
    sidebarWidth: getInitialSidebarWidth(),

    initTheme: () => {
      const current = get().theme
      applyThemeToDOM(current)
    },

    setTheme: (theme) => {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, theme)
      } catch {
        // ignorar
      }
      applyThemeToDOM(theme)
      set({ theme })
    },

    toggleTheme: () => {
      const next: ThemeMode = get().theme === 'dark' ? 'light' : 'dark'
      get().setTheme(next)
    },

    setEditorFont: (editorFont) => {
      set({ editorFont })
      try {
        localStorage.setItem(
          EDITOR_PREFS_KEY,
          JSON.stringify({ font: editorFont, width: get().editorWidth })
        )
      } catch {
        // ignorar
      }
    },

    setEditorWidth: (editorWidth) => {
      set({ editorWidth })
      try {
        localStorage.setItem(
          EDITOR_PREFS_KEY,
          JSON.stringify({ font: get().editorFont, width: editorWidth })
        )
      } catch {
        // ignorar
      }
    },

    toggleSidebar: () => set((s) => ({ isSidebarCollapsed: !s.isSidebarCollapsed })),
    setSidebarCollapsed: (isSidebarCollapsed) => set({ isSidebarCollapsed }),

    setSidebarWidth: (sidebarWidth) => {
      const clamped = Math.min(Math.max(sidebarWidth, MIN_SIDEBAR_WIDTH), MAX_SIDEBAR_WIDTH)
      set({ sidebarWidth: clamped })
      try {
        localStorage.setItem(SIDEBAR_WIDTH_KEY, String(clamped))
      } catch {
        // ignorar
      }
    },

    resetSidebarWidth: () => {
      set({ sidebarWidth: DEFAULT_SIDEBAR_WIDTH })
      try {
        localStorage.setItem(SIDEBAR_WIDTH_KEY, String(DEFAULT_SIDEBAR_WIDTH))
      } catch {
        // ignorar
      }
    },

    toggleFocusMode: () => set((s) => ({ isFocusMode: !s.isFocusMode })),
    setFocusMode: (isFocusMode) => set({ isFocusMode }),

    setCommandPaletteOpen: (isCommandPaletteOpen) => set({ isCommandPaletteOpen }),
    toggleCommandPalette: () => set((s) => ({ isCommandPaletteOpen: !s.isCommandPaletteOpen })),
  }
})

