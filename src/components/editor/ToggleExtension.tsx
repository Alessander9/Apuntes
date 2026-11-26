import { Node, mergeAttributes } from '@tiptap/core'
import { ReactNodeViewRenderer } from '@tiptap/react'
import { ToggleNode } from './ToggleNode'

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    toggleBlock: {
      insertToggleBlock: (attributes?: { title?: string; open?: boolean }) => ReturnType
    }
  }
}

export const ToggleExtension = Node.create({
  name: 'toggleBlock',

  group: 'block',

  content: 'block+',

  defining: true,

  addAttributes() {
    return {
      title: {
        default: 'Haz clic para desplegar...',
        parseHTML: (element) => element.getAttribute('data-toggle-title') || 'Desplegable',
        renderHTML: (attributes) => ({
          'data-toggle-title': attributes.title,
        }),
      },
      open: {
        default: true,
        parseHTML: (element) => element.getAttribute('data-toggle-open') !== 'false',
        renderHTML: (attributes) => ({
          'data-toggle-open': attributes.open ? 'true' : 'false',
        }),
      },
    }
  },

  parseHTML() {
    return [
      {
        tag: 'details[data-type="toggle-block"]',
      },
    ]
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'details',
      mergeAttributes(HTMLAttributes, {
        'data-type': 'toggle-block',
        class: 'toggle-block rounded-xl border border-gray-200 dark:border-slate-800 p-2.5 my-2',
      }),
      ['summary', { class: 'cursor-pointer font-medium' }, HTMLAttributes['data-toggle-title'] || 'Desplegable'],
      ['div', { class: 'toggle-content pl-4 mt-2' }, 0],
    ]
  },

  addNodeView() {
    return ReactNodeViewRenderer(ToggleNode)
  },

  addCommands() {
    return {
      insertToggleBlock:
        (attributes) =>
        ({ commands }) => {
          return commands.insertContent({
            type: this.name,
            attrs: attributes,
            content: [
              {
                type: 'paragraph',
                content: [{ type: 'text', text: 'Escribe aquí los detalles ocultos...' }],
              },
            ],
          })
        },
    }
  },
})
