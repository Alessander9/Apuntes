import { useState } from 'react'
import { NodeViewWrapper, NodeViewContent, type NodeViewProps } from '@tiptap/react'
import type { CalloutType } from './CalloutExtension'

const CALLOUT_CONFIGS: Record<
  CalloutType,
  { label: string; icon: string; bgClass: string; borderClass: string; textClass: string }
> = {
  info: {
    label: 'Información',
    icon: '💡',
    bgClass: 'bg-blue-50/70 dark:bg-blue-950/40',
    borderClass: 'border-blue-200 dark:border-blue-800/70',
    textClass: 'text-blue-900 dark:text-blue-200',
  },
  tip: {
    label: 'Consejo / Idea',
    icon: '✨',
    bgClass: 'bg-purple-50/70 dark:bg-purple-950/40',
    borderClass: 'border-purple-200 dark:border-purple-800/70',
    textClass: 'text-purple-900 dark:text-purple-200',
  },
  success: {
    label: 'Éxito / Hecho',
    icon: '✅',
    bgClass: 'bg-emerald-50/70 dark:bg-emerald-950/40',
    borderClass: 'border-emerald-200 dark:border-emerald-800/70',
    textClass: 'text-emerald-900 dark:text-emerald-200',
  },
  warning: {
    label: 'Alerta / Cuidado',
    icon: '⚠️',
    bgClass: 'bg-amber-50/70 dark:bg-amber-950/40',
    borderClass: 'border-amber-200 dark:border-amber-800/70',
    textClass: 'text-amber-900 dark:text-amber-200',
  },
  danger: {
    label: 'Importante / Urgente',
    icon: '🚨',
    bgClass: 'bg-rose-50/70 dark:bg-rose-950/40',
    borderClass: 'border-rose-200 dark:border-rose-800/70',
    textClass: 'text-rose-900 dark:text-rose-200',
  },
}

export function CalloutNode({ node, updateAttributes }: NodeViewProps) {
  const currentType = (node.attrs.type as CalloutType) || 'info'
  const config = CALLOUT_CONFIGS[currentType] || CALLOUT_CONFIGS.info
  const currentIcon = node.attrs.icon || config.icon

  const [showPicker, setShowPicker] = useState(false)

  const handleSelectType = (type: CalloutType) => {
    updateAttributes({
      type,
      icon: CALLOUT_CONFIGS[type].icon,
    })
    setShowPicker(false)
  }

  return (
    <NodeViewWrapper className="relative my-3">
      <div
        className={`flex items-start gap-3 rounded-xl border p-3 transition-colors ${config.bgClass} ${config.borderClass} ${config.textClass}`}
      >
        {/* Botón de Emoji / Tipo interactivo */}
        <div className="relative shrink-0 select-none" contentEditable={false}>
          <button
            type="button"
            onClick={() => setShowPicker(!showPicker)}
            title="Cambiar tipo de aviso (Clic para opciones)"
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/70 dark:bg-slate-900/60 shadow-2xs hover:scale-110 active:scale-95 transition-transform text-base"
          >
            {currentIcon}
          </button>

          {/* Menú de selección de tipo de Callout */}
          {showPicker && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setShowPicker(false)}
              />
              <div className="absolute top-9 left-0 z-50 w-48 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-1.5 shadow-xl animate-in fade-in zoom-in-95 text-xs">
                {(Object.keys(CALLOUT_CONFIGS) as CalloutType[]).map((key) => {
                  const item = CALLOUT_CONFIGS[key]
                  const isSelected = key === currentType
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleSelectType(key)}
                      className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors ${
                        isSelected ? 'bg-gray-100 dark:bg-slate-700 font-semibold' : ''
                      }`}
                    >
                      <span className="text-sm">{item.icon}</span>
                      <span>{item.label}</span>
                    </button>
                  )
                })}
              </div>
            </>
          )}
        </div>

        {/* Contenido editable del Callout */}
        <NodeViewContent className="flex-1 min-w-0 outline-none leading-relaxed [&>p:first-child]:mt-0 [&>p:last-child]:mb-0" />
      </div>
    </NodeViewWrapper>
  )
}
