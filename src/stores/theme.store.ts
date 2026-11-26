import { create } from 'zustand'

export type ThemeMode = 'light' | 'dark'
export type ThemePalette = 'midnight' | 'obsidian' | 'sepia' | 'light'
export type EditorFont = 'sans' | 'serif' | 'mono'
export type EditorWidth = 'normal' | 'wide'

const THEME_STORAGE_KEY = 'apuntes_theme_mode'
const THEME_PALETTE_KEY = 'apuntes_theme_palette'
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

function getInitialPalette(): ThemePalette {
  try {
    const saved = localStorage.getItem(THEME_PALETTE_KEY) as ThemePalette | null
    if (saved && ['midnight', 'obsidian', 'sepia', 'light'].includes(saved)) {
      return saved
    }
    const legacy = localStorage.getItem(THEME_STORAGE_KEY)
    if (legacy === 'dark') return 'midnight'
    if (legacy === 'light') return 'light'
  } catch {
    // ignorar
  }
  return 'midnight'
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

function applyPaletteToDOM(palette: ThemePalette) {
  if (typeof document !== 'undefined') {
    const root = document.documentElement
    root.setAttribute('data-theme', palette)
    root.classList.toggle('dark', palette === 'midnight' || palette === 'obsidian')
  }
}

interface ThemeState {
  theme: ThemeMode
  palette: ThemePalette
  editorFont: EditorFont
  editorWidth: EditorWidth
  isSidebarCollapsed: boolean
  isFocusMode: boolean
  isCommandPaletteOpen: boolean
  sidebarWidth: number

  setPalette: (palette: ThemePalette) => void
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
  const initialPalette = getInitialPalette()
  const initialTheme: ThemeMode =
    initialPalette === 'midnight' || initialPalette === 'obsidian' ? 'dark' : 'light'

  return {
    theme: initialTheme,
    palette: initialPalette,
    editorFont: prefs.font,
    editorWidth: prefs.width,
    isSidebarCollapsed: false,
    isFocusMode: false,
    isCommandPaletteOpen: false,
    sidebarWidth: getInitialSidebarWidth(),

    initTheme: () => {
      const currentPalette = get().palette
      applyPaletteToDOM(currentPalette)
    },

    setPalette: (palette) => {
      const nextTheme: ThemeMode =
        palette === 'midnight' || palette === 'obsidian' ? 'dark' : 'light'
      try {
        localStorage.setItem(THEME_PALETTE_KEY, palette)
        localStorage.setItem(THEME_STORAGE_KEY, nextTheme)
      } catch {
        // ignorar
      }
      applyPaletteToDOM(palette)
      set({ palette, theme: nextTheme })
    },

    setTheme: (theme) => {
      const currentPalette = get().palette
      let nextPalette: ThemePalette = theme === 'dark' ? 'midnight' : 'light'
      if (theme === 'dark' && currentPalette === 'obsidian') {
        nextPalette = 'obsidian'
      }
      get().setPalette(nextPalette)
    },

    toggleTheme: () => {
      const current = get().palette
      if (current === 'midnight' || current === 'obsidian') {
        get().setPalette('light')
      } else {
        get().setPalette('midnight')
      }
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

