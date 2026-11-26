import { useState } from 'react'
import { NodeViewWrapper, NodeViewContent, type NodeViewProps } from '@tiptap/react'
import { ChevronRight } from 'lucide-react'

export function ToggleNode({ node, updateAttributes }: NodeViewProps) {
  const isOpen = node.attrs.open !== false
  const title = node.attrs.title || 'Haz clic para desplegar...'

  const [isEditingTitle, setIsEditingTitle] = useState(false)
  const [localTitle, setLocalTitle] = useState(title)

  const handleToggle = () => {
    updateAttributes({ open: !isOpen })
  }

  const handleTitleBlur = () => {
    setIsEditingTitle(false)
    const trimmed = localTitle.trim() || 'Desplegable'
    setLocalTitle(trimmed)
    updateAttributes({ title: trimmed })
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleTitleBlur()
    }
  }

  return (
    <NodeViewWrapper className="my-2.5">
      <div className="rounded-xl border border-gray-200/90 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-800/30 overflow-hidden transition-all shadow-2xs">
        {/* Encabezado desplegable interactivo */}
        <div
          className="flex items-center gap-2 px-3 py-2 select-none cursor-pointer hover:bg-gray-100/60 dark:hover:bg-slate-800/60 transition-colors"
          contentEditable={false}
          onClick={handleToggle}
        >
          <button
            type="button"
            className="flex h-5 w-5 items-center justify-center rounded text-gray-500 dark:text-slate-400 hover:text-gray-800 dark:hover:text-slate-100 transition-colors"
          >
            <ChevronRight
              className={`h-4 w-4 transition-transform duration-200 ${
                isOpen ? 'rotate-90 text-blue-600 dark:text-blue-400' : ''
              }`}
            />
          </button>

          {isEditingTitle ? (
            <input
              type="text"
              autoFocus
              value={localTitle}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => setLocalTitle(e.target.value)}
              onBlur={handleTitleBlur}
              onKeyDown={handleKeyDown}
              className="flex-1 bg-transparent text-sm font-semibold text-gray-800 dark:text-slate-100 outline-none border-b border-blue-500 py-0.5"
            />
          ) : (
            <span
              onDoubleClick={(e) => {
                e.stopPropagation()
                setIsEditingTitle(true)
              }}
              title="Doble clic para editar título"
              className="flex-1 text-sm font-semibold text-gray-700 dark:text-slate-200 truncate cursor-text"
            >
              {title}
            </span>
          )}

          <span className="text-[10px] text-gray-400 dark:text-slate-500 font-normal">
            {isOpen ? 'Ocultar' : 'Expandir'}
          </span>
        </div>

        {/* Contenido colapsable */}
        {isOpen && (
          <div className="px-3 pb-3 pt-1 border-t border-gray-100 dark:border-slate-800/60 bg-white/50 dark:bg-slate-900/40">
            <NodeViewContent className="pl-3 border-l-2 border-blue-200 dark:border-blue-900/60 text-sm outline-none leading-relaxed [&>p:first-child]:mt-0 [&>p:last-child]:mb-0" />
          </div>
        )}
      </div>
    </NodeViewWrapper>
  )
}
