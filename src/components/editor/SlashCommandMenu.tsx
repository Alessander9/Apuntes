import { useEffect, useState, useMemo } from 'react'
import type { Editor } from '@tiptap/react'
import {
  Heading1,
  Heading2,
  Heading3,
  CheckSquare,
  List,
  ListOrdered,
  Minus,
  Image as ImageIcon,
  Sparkles,
  Calculator,
  Scale,
  Lightbulb,
  ChevronDown,
} from 'lucide-react'
import {
  parseAllFinanceLines,
  formatAmountCompact,
} from '@/lib/calculator'

interface SlashCommandMenuProps {
  editor: Editor | null
  onRequestImageUpload: () => void
  onRequestGiphyModal?: () => void
}

interface SlashOption {
  id: string
  label: string
  description: string
  keywords: string[]
  icon: React.ReactNode
  run: (editor: Editor) => void
}

export function SlashCommandMenu({
  editor,
  onRequestImageUpload,
  onRequestGiphyModal,
}: SlashCommandMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [coords, setCoords] = useState<{ top: number; left: number }>({ top: 0, left: 0 })

  const options = useMemo<SlashOption[]>(
    () => [
      {
        id: 'callout',
        label: 'Caja destacada / Callout',
        description: 'Bloque con fondo suave, borde e icono personalizable',
        keywords: ['callout', 'aviso', 'nota', 'alerta', 'caja', 'destacado', 'info'],
        icon: <Lightbulb className="h-4 w-4 text-amber-500" />,
        run: (ed) => (ed.chain().focus() as any).setCallout({ type: 'info', icon: '💡' }).run(),
      },
      {
        id: 'toggle',
        label: 'Lista desplegable / Toggle',
        description: 'Bloque colapsable para ocultar y mostrar detalles',
        keywords: ['toggle', 'desplegable', 'acordeon', 'colapsar', 'detalles'],
        icon: <ChevronDown className="h-4 w-4 text-purple-500" />,
        run: (ed) => (ed.chain().focus() as any).insertToggleBlock({ title: 'Haz clic para desplegar...' }).run(),
      },
      {
        id: 'task',
        label: 'Lista de tareas',
        description: 'Casilla de verificación interactiva',
        keywords: ['tarea', 'todo', 'check', 'lista'],
        icon: <CheckSquare className="h-4 w-4 text-blue-600" />,
        run: (ed) => ed.chain().focus().toggleTaskItem().run(),
      },
      {
        id: 'h1',
        label: 'Título 1',
        description: 'Encabezado principal grande',
        keywords: ['h1', 'titulo', 'encabezado', 'grande'],
        icon: <Heading1 className="h-4 w-4 text-gray-700 dark:text-slate-200" />,
        run: (ed) => ed.chain().focus().toggleHeading({ level: 1 }).run(),
      },
      {
        id: 'h2',
        label: 'Título 2',
        description: 'Encabezado de sección mediano',
        keywords: ['h2', 'subtitulo', 'mediano'],
        icon: <Heading2 className="h-4 w-4 text-gray-700 dark:text-slate-200" />,
        run: (ed) => ed.chain().focus().toggleHeading({ level: 2 }).run(),
      },
      {
        id: 'h3',
        label: 'Título 3',
        description: 'Subtítulo compacto',
        keywords: ['h3', 'pequeno'],
        icon: <Heading3 className="h-4 w-4 text-gray-700 dark:text-slate-200" />,
        run: (ed) => ed.chain().focus().toggleHeading({ level: 3 }).run(),
      },
      {
        id: 'bullet',
        label: 'Lista con viñetas',
        description: 'Lista simple con puntos',
        keywords: ['lista', 'bullet', 'puntos'],
        icon: <List className="h-4 w-4 text-gray-700 dark:text-slate-200" />,
        run: (ed) => ed.chain().focus().toggleBulletList().run(),
      },
      {
        id: 'ordered',
        label: 'Lista numerada',
        description: 'Lista ordenada con números',
        keywords: ['numeros', 'ordenada', '1'],
        icon: <ListOrdered className="h-4 w-4 text-gray-700 dark:text-slate-200" />,
        run: (ed) => ed.chain().focus().toggleOrderedList().run(),
      },
      {
        id: 'hr',
        label: 'Separador',
        description: 'Línea divisoria horizontal',
        keywords: ['linea', 'separador', 'hr', 'divisor'],
        icon: <Minus className="h-4 w-4 text-gray-700 dark:text-slate-200" />,
        run: (ed) => ed.chain().focus().setHorizontalRule().run(),
      },
      {
        id: 'image',
        label: 'Imagen',
        description: 'Subir e insertar imagen libre',
        keywords: ['imagen', 'foto', 'img'],
        icon: <ImageIcon className="h-4 w-4 text-emerald-600" />,
        run: () => onRequestImageUpload(),
      },
      {
        id: 'giphy',
        label: 'GIF animado',
        description: 'Buscar e insertar GIF de GIPHY',
        keywords: ['gif', 'giphy', 'sticker', 'meme', 'animacion'],
        icon: <Sparkles className="h-4 w-4 text-pink-500" />,
        run: () => onRequestGiphyModal?.(),
      },
      {
        id: 'calc-total',
        label: 'Calcular total / balance',
        description: 'Calcula ingresos y egresos de las líneas anteriores',
        keywords: ['calc', 'total', 'balance', 'suma', 'calcular', 'cuenta'],
        icon: <Calculator className="h-4 w-4 text-emerald-500" />,
        run: (ed) => {
          const { state } = ed
          const textBefore = state.doc.textBetween(0, state.selection.from, '\n')
          const summary = parseAllFinanceLines(textBefore)
          if (summary.items.length > 0) {
            const formatted = formatAmountCompact(summary.balance)
            ed.chain().focus().insertContent(`**Total:** ${formatted}`).run()
          } else {
            ed.chain().focus().insertContent('total = ').run()
          }
        },
      },
      {
        id: 'finance-template',
        label: 'Plantilla de Finanzas',
        description: 'Ingresos y egresos con cálculo automático',
        keywords: ['finanzas', 'presupuesto', 'ingresos', 'egresos', 'gastos', 'dinero'],
        icon: <Scale className="h-4 w-4 text-blue-500" />,
        run: (ed) => {
          const sample = `mensualidad de tal cosa 240\npago de pagina web 690\ntotal = `
          ed.chain().focus().insertContent(sample).run()
        },
      },
    ],
    [onRequestImageUpload, onRequestGiphyModal]
  )

  const filteredOptions = useMemo(() => {
    const q = query.toLowerCase().trim()
    if (!q) return options
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        o.keywords.some((k) => k.includes(q))
    )
  }, [options, query])

  const executeOption = (opt: SlashOption) => {
    if (!editor) return
    const { $from } = editor.state.selection
    const textBefore = $from.parent.textBetween(0, $from.parentOffset, undefined, '\ufffc')
    const slashMatch = textBefore.match(/(?:^|\s)(\/[a-zA-Z0-9áéíóúñ]*)$/)

    if (slashMatch) {
      const matchLength = slashMatch[1].length
      const from = $from.pos - matchLength
      const to = $from.pos
      editor.chain().focus().deleteRange({ from, to }).run()
    }

    opt.run(editor)
    setIsOpen(false)
  }

  useEffect(() => {
    if (!editor) return

    const updateSlashState = () => {
      const { selection } = editor.state
      if (!selection.empty) {
        setIsOpen(false)
        return
      }

      const { $from } = selection
      const textBefore = $from.parent.textBetween(0, $from.parentOffset, undefined, '\ufffc')
      const match = textBefore.match(/(?:^|\s)\/([a-zA-Z0-9áéíóúñ]*)$/)

      if (match) {
        const q = match[1] || ''
        setQuery(q)
        setSelectedIndex(0)

        try {
          const domCoords = editor.view.coordsAtPos($from.pos)
          setCoords({
            top: Math.min(window.innerHeight - 280, domCoords.bottom + 8),
            left: Math.min(window.innerWidth - 260, Math.max(16, domCoords.left)),
          })
          setIsOpen(true)
        } catch {
          setIsOpen(false)
        }
      } else {
        setIsOpen(false)
      }
    }

    editor.on('update', updateSlashState)
    editor.on('selectionUpdate', updateSlashState)

    return () => {
      editor.off('update', updateSlashState)
      editor.off('selectionUpdate', updateSlashState)
    }
  }, [editor])

  useEffect(() => {
    if (!isOpen || !editor) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!filteredOptions.length) return

      if (e.key === 'ArrowDown') {
        e.preventDefault()
        e.stopPropagation()
        setSelectedIndex((prev) => (prev + 1) % filteredOptions.length)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        e.stopPropagation()
        setSelectedIndex((prev) => (prev - 1 + filteredOptions.length) % filteredOptions.length)
      } else if (e.key === 'Enter') {
        e.preventDefault()
        e.stopPropagation()
        const chosen = filteredOptions[selectedIndex]
        if (chosen) executeOption(chosen)
      } else if (e.key === 'Escape') {
        e.preventDefault()
        setIsOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown, true)
    return () => window.removeEventListener('keydown', handleKeyDown, true)
  })

  if (!isOpen || filteredOptions.length === 0) return null

  return (
    <div
      style={{ top: coords.top, left: coords.left }}
      className="fixed z-50 w-60 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-1.5 shadow-2xl animate-in fade-in zoom-in-95 duration-100"
    >
      <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-gray-400 dark:text-slate-500">
        Bloques rápidos (/)
      </div>
      <div className="max-h-56 overflow-y-auto space-y-0.5">
        {filteredOptions.map((opt, idx) => {
          const isSelected = idx === selectedIndex
          return (
            <button
              key={opt.id}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault()
                executeOption(opt)
              }}
              onMouseEnter={() => setSelectedIndex(idx)}
              className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left transition-colors ${
                isSelected
                  ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                  : 'text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-700/50'
              }`}
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-gray-200/80 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xs">
                {opt.icon}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-medium truncate">{opt.label}</div>
                <div className="text-[10px] text-gray-400 dark:text-slate-400 truncate">
                  {opt.description}
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

