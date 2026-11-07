import { create } from 'zustand'

export type ThemeMode = 'light' | 'dark'
export type EditorFont = 'sans' | 'serif' | 'mono'
export type EditorWidth = 'normal' | 'wide'

const THEME_STORAGE_KEY = 'apuntes_theme_mode'
const EDITOR_PREFS_KEY = 'apuntes_editor_prefs'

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

  toggleTheme: () => void
  setTheme: (theme: ThemeMode) => void
  initTheme: () => void

  setEditorFont: (font: EditorFont) => void
  setEditorWidth: (width: EditorWidth) => void
  toggleSidebar: () => void
  setSidebarCollapsed: (collapsed: boolean) => void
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

    toggleFocusMode: () => set((s) => ({ isFocusMode: !s.isFocusMode })),
    setFocusMode: (isFocusMode) => set({ isFocusMode }),

    setCommandPaletteOpen: (isCommandPaletteOpen) => set({ isCommandPaletteOpen }),
    toggleCommandPalette: () => set((s) => ({ isCommandPaletteOpen: !s.isCommandPaletteOpen })),
  }
})

