import { useState } from 'react'
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { X, Download, TrendingUp, TrendingDown, Scale, PieChart as PieIcon, BarChart3 } from 'lucide-react'
import { formatCurrency, type FinanceSummary } from '@/lib/calculator'

interface FinanceChartsModalProps {
  isOpen: boolean
  onClose: () => void
  summary: FinanceSummary
  noteTitle?: string
}

const COLORS = ['#10b981', '#ef4444', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16']

export function FinanceChartsModal({
  isOpen,
  onClose,
  summary,
  noteTitle = 'Nota',
}: FinanceChartsModalProps) {
  const [chartType, setChartType] = useState<'pie' | 'bar'>('pie')

  if (!isOpen) return null

  // Preparar datos para gráfico de desglose general (Ingresos vs Egresos)
  const generalData = [
    { name: 'Ingresos (+)', value: summary.totalIncome, color: '#10b981' },
    { name: 'Egresos (-)', value: summary.totalExpense, color: '#ef4444' },
  ].filter((d) => d.value > 0)

  // Preparar datos por partida individual detectada
  const itemsData = summary.items.map((item, idx) => ({
    name: item.description.length > 20 ? item.description.slice(0, 18) + '...' : item.description,
    fullName: item.description,
    value: Math.abs(item.amount),
    type: item.type,
    color: item.type === 'income' ? '#10b981' : COLORS[(idx + 1) % COLORS.length],
  }))

  // Exportar partidas a CSV
  const handleExportCsv = () => {
    const rows = [
      ['Concepto', 'Tipo', 'Monto'],
      ...summary.items.map((it) => [
        `"${it.description.replace(/"/g, '""')}"`,
        it.type === 'income' ? 'Ingreso' : 'Egreso',
        it.amount.toString(),
      ]),
      ['Total Ingresos', '', summary.totalIncome.toString()],
      ['Total Egresos', '', summary.totalExpense.toString()],
      ['Balance Neto', '', summary.balance.toString()],
    ]

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + rows.map((r) => r.join(',')).join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    const safeTitle = (noteTitle || 'balance').toLowerCase().replace(/[^a-z0-9-_]+/gi, '-')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `${safeTitle}-finanzas.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const isPositive = summary.balance >= 0

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-150">
      <div className="w-full max-w-2xl rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-2xl transition-all max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
              <BarChart3 className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-800 dark:text-slate-100">
                Gráficos y Balance Financiero
              </h2>
              <p className="text-[11px] text-gray-500 dark:text-slate-400">
                {noteTitle} • {summary.items.length} partidas detectadas
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1 text-xs font-medium text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors shadow-2xs"
              title="Descargar archivo CSV compatible con Excel"
            >
              <Download className="h-3.5 w-3.5 text-emerald-600" />
              <span>Exportar CSV</span>
            </button>
            <button
              onClick={onClose}
              className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Tarjetas resumen de métricas */}
        <div className="grid grid-cols-3 gap-3 my-4 shrink-0">
          <div className="rounded-xl border border-emerald-100 dark:border-emerald-900/50 bg-emerald-50/50 dark:bg-emerald-950/30 p-2.5">
            <div className="flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
              <TrendingUp className="h-3 w-3" />
              <span>Total Ingresos</span>
            </div>
            <p className="text-sm font-bold text-emerald-800 dark:text-emerald-300 mt-1">
              {formatCurrency(summary.totalIncome)}
            </p>
          </div>

          <div className="rounded-xl border border-rose-100 dark:border-rose-900/50 bg-rose-50/50 dark:bg-rose-950/30 p-2.5">
            <div className="flex items-center gap-1 text-[11px] font-medium text-rose-700 dark:text-rose-400">
              <TrendingDown className="h-3 w-3" />
              <span>Total Egresos</span>
            </div>
            <p className="text-sm font-bold text-rose-800 dark:text-rose-300 mt-1">
              {formatCurrency(summary.totalExpense)}
            </p>
          </div>

          <div
            className={`rounded-xl border p-2.5 ${
              isPositive
                ? 'border-blue-100 dark:border-blue-900/50 bg-blue-50/50 dark:bg-blue-950/30'
                : 'border-amber-100 dark:border-amber-900/50 bg-amber-50/50 dark:bg-amber-950/30'
            }`}
          >
            <div
              className={`flex items-center gap-1 text-[11px] font-medium ${
                isPositive ? 'text-blue-700 dark:text-blue-400' : 'text-amber-700 dark:text-amber-400'
              }`}
            >
              <Scale className="h-3 w-3" />
              <span>Balance Neto</span>
            </div>
            <p
              className={`text-sm font-bold mt-1 ${
                isPositive ? 'text-blue-800 dark:text-blue-300' : 'text-amber-800 dark:text-amber-300'
              }`}
            >
              {formatCurrency(summary.balance)}
            </p>
          </div>
        </div>

        {/* Switcher de Tipo de Gráfico */}
        <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-slate-800 shrink-0">
          <span className="text-xs font-semibold text-gray-700 dark:text-slate-300">
            Visualización
          </span>
          <div className="flex items-center rounded-lg bg-gray-100 dark:bg-slate-800 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setChartType('pie')}
              className={`flex items-center gap-1 rounded-md px-2.5 py-1 transition-colors ${
                chartType === 'pie'
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 font-semibold shadow-2xs'
                  : 'text-gray-500 hover:text-gray-800 dark:hover:text-slate-200'
              }`}
            >
              <PieIcon className="h-3 w-3" />
              <span>Pastel</span>
            </button>
            <button
              type="button"
              onClick={() => setChartType('bar')}
              className={`flex items-center gap-1 rounded-md px-2.5 py-1 transition-colors ${
                chartType === 'bar'
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 font-semibold shadow-2xs'
                  : 'text-gray-500 hover:text-gray-800 dark:hover:text-slate-200'
              }`}
            >
              <BarChart3 className="h-3 w-3" />
              <span>Barras</span>
            </button>
          </div>
        </div>

        {/* Gráfico interactivo */}
        <div className="flex-1 w-full min-h-[220px] max-h-[260px] my-2">
          {summary.items.length === 0 ? (
            <div className="flex items-center justify-center h-full text-xs text-gray-400 italic">
              No hay partidas financieras detectadas para graficar
            </div>
          ) : chartType === 'pie' ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={generalData.length > 0 ? itemsData : generalData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {itemsData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: any) => [formatCurrency(Number(val)), 'Monto']}
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    borderRadius: '0.75rem',
                    border: 'none',
                    color: '#fff',
                    fontSize: '11px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={itemsData} margin={{ top: 10, right: 10, left: 10, bottom: 25 }}>
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10, fill: '#94a3b8' }}
                  interval={0}
                  angle={-20}
                  textAnchor="end"
                />
                <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip
                  formatter={(val: any) => [formatCurrency(Number(val)), 'Monto']}
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    borderRadius: '0.75rem',
                    border: 'none',
                    color: '#fff',
                    fontSize: '11px',
                  }}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {itemsData.map((entry, index) => (
                    <Cell key={`bar-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end pt-3 border-t border-gray-100 dark:border-slate-800 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-gray-100 dark:bg-slate-800 px-4 py-1.5 text-xs font-semibold text-gray-700 dark:text-slate-200 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  )
}
