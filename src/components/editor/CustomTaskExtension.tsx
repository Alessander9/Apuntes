import { mergeAttributes, Node } from '@tiptap/core'
import { ReactNodeViewRenderer } from '@tiptap/react'
import { TaskItemNode } from './TaskItemNode'

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    customTaskItem: {
      toggleTaskItem: () => ReturnType
    }
  }
}

export const CustomTaskItem = Node.create({
  name: 'taskItem',

  group: 'block',

  content: 'inline*',

  defining: true,

  addAttributes() {
    return {
      checked: {
        default: false,
        parseHTML: (element) => element.getAttribute('data-checked') === 'true',
        renderHTML: (attributes) => ({
          'data-checked': attributes.checked ? 'true' : 'false',
        }),
      },
    }
  },

  parseHTML() {
    return [
      {
        tag: 'div[data-type="task-item"]',
      },
    ]
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(HTMLAttributes, { 'data-type': 'task-item' }),
      0,
    ]
  },

  addNodeView() {
    return ReactNodeViewRenderer(TaskItemNode)
  },

  addCommands() {
    return {
      toggleTaskItem:
        () =>
        ({ editor, commands }) => {
          if (editor.isActive('taskItem')) {
            return commands.setNode('paragraph')
          }
          return commands.setNode('taskItem', { checked: false })
        },
    }
  },

  addKeyboardShortcuts() {
    return {
      Enter: ({ editor }) => {
        if (!editor.isActive('taskItem')) return false
        const { $from, empty } = editor.state.selection
        if (!empty) return false

        if ($from.parent.content.size === 0) {
          return editor.commands.setNode('paragraph')
        }

        return editor
          .chain()
          .splitBlock()
          .setNode('taskItem', { checked: false })
          .run()
      },
      Backspace: ({ editor }) => {
        const { $from, empty } = editor.state.selection
        if (!empty || $from.parent.type.name !== 'taskItem') return false
        if ($from.parentOffset === 0) {
          return editor.commands.setNode('paragraph')
        }
        return false
      },
    }
  },
})
