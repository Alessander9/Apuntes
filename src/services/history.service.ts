import type { Note } from '@/types/note.types'
import type { JSONContent } from '@tiptap/react'
import { extractPlainText, getNoteStats } from '@/lib/utils'

export interface NoteVersion {
  id: string
  note_id: string
  timestamp: string
  title: string
  content: JSONContent
  words: number
  chars: number
}

const MAX_VERSIONS = 25
const HISTORY_PREFIX = 'apuntes_history_'

export const historyService = {
  getHistory(noteId: string): NoteVersion[] {
    try {
      const raw = localStorage.getItem(`${HISTORY_PREFIX}${noteId}`)
      if (!raw) return []
      return JSON.parse(raw)
    } catch {
      return []
    }
  },

  saveSnapshot(note: Note): void {
    if (!note || !note.id) return

    try {
      const history = this.getHistory(note.id)
      const stats = getNoteStats(note.content)
      const currentText = `${note.title}\n${extractPlainText(note.content)}`

      // Si la versión más reciente es idéntica en texto, no duplicar
      if (history.length > 0) {
        const last = history[0]
        const lastText = `${last.title}\n${extractPlainText(last.content)}`
        if (lastText.trim() === currentText.trim()) {
          return
        }
      }

      const newVersion: NoteVersion = {
        id: `v_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        note_id: note.id,
        timestamp: new Date().toISOString(),
        title: note.title || 'Sin título',
        content: note.content,
        words: stats.words,
        chars: stats.chars,
      }

      const updated = [newVersion, ...history].slice(0, MAX_VERSIONS)
      localStorage.setItem(`${HISTORY_PREFIX}${note.id}`, JSON.stringify(updated))
    } catch {
      // Ignorar errores de quota de almacenamiento
    }
  },

  clearHistory(noteId: string): void {
    try {
      localStorage.removeItem(`${HISTORY_PREFIX}${noteId}`)
    } catch {
      // ignorar
    }
  },
}
