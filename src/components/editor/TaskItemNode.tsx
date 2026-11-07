import {
  NodeViewContent,
  NodeViewWrapper,
  type NodeViewProps,
} from '@tiptap/react'
import { Check } from 'lucide-react'

export function TaskItemNode({ node, updateAttributes }: NodeViewProps) {
  const checked = Boolean(node.attrs.checked)

  return (
    <NodeViewWrapper className="flex items-start gap-2.5 my-1.5 group">
      <button
        type="button"
        contentEditable={false}
        onClick={() => updateAttributes({ checked: !checked })}
        className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-all cursor-pointer select-none ${
          checked
            ? 'bg-blue-600 border-blue-600 text-white shadow-xs'
            : 'border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:border-blue-500 dark:hover:border-blue-400'
        }`}
      >
        {checked && <Check className="h-3 w-3 stroke-[3]" />}
      </button>

      <NodeViewContent
        className={`flex-1 min-w-0 outline-none leading-relaxed transition-colors ${
          checked
            ? 'line-through text-gray-400 dark:text-slate-500'
            : 'text-gray-800 dark:text-slate-200'
        }`}
      />
    </NodeViewWrapper>
  )
}

