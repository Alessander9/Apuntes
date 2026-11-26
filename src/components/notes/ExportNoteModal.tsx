import { useState } from 'react'
import type { Note } from '@/types/note.types'
import {
  FileText,
  Download,
  Printer,
  Copy,
  Check,
  X,
  Code2,
} from 'lucide-react'
import { downloadMarkdownFile, copyNoteToClipboard } from '@/lib/utils'
import { downloadHtmlFile, printNoteToPdf } from '@/lib/exportUtils'

interface ExportNoteModalProps {
  isOpen: boolean
  onClose: () => void
  note: Note
}

export function ExportNoteModal({ isOpen, onClose, note }: ExportNoteModalProps) {
  const [copied, setCopied] = useState(false)

  if (!isOpen) return null

  const handleCopy = async () => {
    await copyNoteToClipboard(note.title, note.content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handlePdf = () => {
    onClose()
    setTimeout(() => {
      printNoteToPdf()
    }, 150)
  }

  const handleMd = () => {
    downloadMarkdownFile(note.title, note.content)
    onClose()
  }

  const handleHtml = () => {
    downloadHtmlFile(note.title, note.content, note.cover_url, note.tags)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-150">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-2xl transition-all">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
              <Download className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-800 dark:text-slate-100">
                Exportar Nota
              </h2>
              <p className="text-[11px] text-gray-500 dark:text-slate-400 truncate max-w-[240px]">
                {note.title.trim() || 'Sin título'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Opciones de exportación */}
        <div className="space-y-2.5 my-4">
          {/* Opción PDF */}
          <button
            type="button"
            onClick={handlePdf}
            className="flex w-full items-center justify-between rounded-xl border border-gray-200 dark:border-slate-800 p-3 hover:border-blue-500 hover:bg-blue-50/40 dark:hover:bg-blue-950/20 transition-all text-left group"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400">
                <Printer className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-xs font-semibold text-gray-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                  Documento PDF (Imprimir / Guardar)
                </h3>
                <p className="text-[11px] text-gray-500 dark:text-slate-400">
                  Formato editorial vectorizado, limpio sin barras ni botones
                </p>
              </div>
            </div>
          </button>

          {/* Opción Markdown */}
          <button
            type="button"
            onClick={handleMd}
            className="flex w-full items-center justify-between rounded-xl border border-gray-200 dark:border-slate-800 p-3 hover:border-blue-500 hover:bg-blue-50/40 dark:hover:bg-blue-950/20 transition-all text-left group"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
                <FileText className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-xs font-semibold text-gray-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                  Archivo Markdown (.md)
                </h3>
                <p className="text-[11px] text-gray-500 dark:text-slate-400">
                  Compatible con Obsidian, GitHub, Bear y editores de código
                </p>
              </div>
            </div>
          </button>

          {/* Opción HTML Autónomo */}
          <button
            type="button"
            onClick={handleHtml}
            className="flex w-full items-center justify-between rounded-xl border border-gray-200 dark:border-slate-800 p-3 hover:border-blue-500 hover:bg-blue-50/40 dark:hover:bg-blue-950/20 transition-all text-left group"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
                <Code2 className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-xs font-semibold text-gray-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                  Página Web Autónoma (.html)
                </h3>
                <p className="text-[11px] text-gray-500 dark:text-slate-400">
                  Diseño web responsivo con estilos y modo oscuro incrustados
                </p>
              </div>
            </div>
          </button>

          {/* Opción Copiar texto */}
          <button
            type="button"
            onClick={handleCopy}
            className="flex w-full items-center justify-between rounded-xl border border-gray-200 dark:border-slate-800 p-3 hover:border-blue-500 hover:bg-blue-50/40 dark:hover:bg-blue-950/20 transition-all text-left group"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400">
                {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
              </div>
              <div>
                <h3 className="text-xs font-semibold text-gray-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                  {copied ? '¡Copiado al portapapeles!' : 'Copiar todo el contenido'}
                </h3>
                <p className="text-[11px] text-gray-500 dark:text-slate-400">
                  Copia el título y cuerpo formateado para pegar donde desees
                </p>
              </div>
            </div>
          </button>
        </div>

        {/* Footer */}
        <div className="flex justify-end pt-3 border-t border-gray-100 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-1.5 text-xs font-semibold text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  )
}
