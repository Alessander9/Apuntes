import { useMemo, useState } from 'react'
import type { Editor } from '@tiptap/react'
import {
  parseAllFinanceLines,
  formatCurrency,
  formatAmountCompact,
} from '@/lib/calculator'
import {
  TrendingUp,
  TrendingDown,
  Scale,
  Plus,
  X,
  Calculator,
  BarChart3,
} from 'lucide-react'
import { FinanceChartsModal } from './FinanceChartsModal'

interface FinanceSummaryBarProps {
  editor: Editor | null
  forceOpen?: boolean
  onToggleForceOpen?: () => void
}

export function FinanceSummaryBar({
  editor,
  forceOpen = false,
  onToggleForceOpen,
}: FinanceSummaryBarProps) {
  const [showChartsModal, setShowChartsModal] = useState(false)
  // Extraer texto plano del editor para analizar líneas financieras
  const plainText = editor?.getText() || ''

  const summary = useMemo(() => {
    return parseAllFinanceLines(plainText)
  }, [plainText])

  const hasItems = summary.items.length > 0

  // Si no hay items y no está forzado a abrir por el usuario, no mostrar
  if (!hasItems && !forceOpen) {
    return null
  }

  const isPositive = summary.balance >= 0

  const handleInsertTotal = () => {
    if (!editor) return
    const formatted = formatAmountCompact(summary.balance)
    editor
      .chain()
      .focus()
      .insertContent(`\n**Total:** ${summary.balance < 0 ? '' : '+'}${formatted}\n`)
      .run()
  }

  const handleInsertBreakdown = () => {
    if (!editor) return
    const inc = formatCurrency(summary.totalIncome)
    const exp = formatCurrency(summary.totalExpense)
    const bal = formatCurrency(summary.balance)

    const markdown = `
### Balance de Ingresos y Egresos
- **Ingresos (+):** ${inc}
- **Egresos (-):** ${exp}
- **Balance Neto:** ${bal}
`
    editor.chain().focus().insertContent(markdown).run()
  }

  const handleInsertTemplate = () => {
    if (!editor) return
    const template = `
### Registro Financiero
mensualidad de tal cosa 240
pago de pagina web 690
total = 
`
    editor.chain().focus().insertContent(template).run()
  }

  return (
    <div className="mx-auto w-full transition-all duration-200">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-200/90 dark:border-slate-800 bg-gray-50/90 dark:bg-slate-900/90 p-2 sm:px-3.5 sm:py-2 text-xs shadow-xs backdrop-blur-sm mb-4">
        {/* Cabecera / Badge */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-lg bg-blue-100/70 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 font-semibold px-2 py-1">
            <Calculator className="h-3.5 w-3.5" />
            <span>Finanzas</span>
          </div>

          {!hasItems ? (
            <span className="text-gray-500 dark:text-slate-400 text-[11px]">
              Escribe líneas como <i>"mensualidad 240"</i> o <i>"pago web 690"</i>
            </span>
          ) : (
            <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
              {/* Ingresos */}
              <div className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                <TrendingUp className="h-3 w-3" />
                <span>Ingresos:</span>
                <span className="font-semibold">{formatCurrency(summary.totalIncome)}</span>
              </div>

              <span className="text-gray-300 dark:text-slate-700">|</span>

              {/* Egresos */}
              <div className="flex items-center gap-1 text-rose-600 dark:text-rose-400 font-medium">
                <TrendingDown className="h-3 w-3" />
                <span>Egresos:</span>
                <span className="font-semibold">{formatCurrency(summary.totalExpense)}</span>
              </div>

              <span className="text-gray-300 dark:text-slate-700">|</span>

              {/* Balance */}
              <div
                className={`flex items-center gap-1 px-2 py-0.5 rounded-md font-bold ${
                  isPositive
                    ? 'bg-emerald-100/80 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300'
                    : 'bg-rose-100/80 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300'
                }`}
              >
                <Scale className="h-3 w-3" />
                <span>Balance:</span>
                <span>{formatCurrency(summary.balance)}</span>
              </div>
            </div>
          )}
        </div>

        {/* Botones de acción rápida */}
        <div className="flex items-center gap-1 sm:gap-1.5 ml-auto">
          {hasItems ? (
            <>
              <button
                type="button"
                onClick={handleInsertTotal}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 font-medium text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors shadow-2xs"
                title="Inserta el resultado del balance en la nota"
              >
                <Plus className="h-3 w-3 text-blue-500" />
                <span>Insertar total</span>
              </button>

              <button
                type="button"
                onClick={handleInsertBreakdown}
                className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 font-medium text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors shadow-2xs"
                title="Inserta resumen detallado con ingresos, egresos y balance"
              >
                <span>Desglose</span>
              </button>

              <button
                type="button"
                onClick={() => setShowChartsModal(true)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/60 font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors shadow-2xs"
                title="Ver gráficos interactivos de ingresos vs egresos y exportar CSV"
              >
                <BarChart3 className="h-3 w-3" />
                <span>Gráficos</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleInsertTemplate}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors shadow-2xs"
            >
              <Plus className="h-3 w-3" />
              <span>Insertar ejemplo</span>
            </button>
          )}

          {onToggleForceOpen && (
            <button
              type="button"
              onClick={onToggleForceOpen}
              className="p-1 rounded-md text-gray-400 hover:text-gray-600 dark:hover:text-slate-200 hover:bg-gray-200/50 dark:hover:bg-slate-800"
              title="Ocultar calculadora"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Modal con Gráficos interactivos de Recharts y exportación a CSV */}
      <FinanceChartsModal
        isOpen={showChartsModal}
        onClose={() => setShowChartsModal(false)}
        summary={summary}
        noteTitle={plainText.split('\n')[0] || 'Finanzas'}
      />
    </div>
  )
}
