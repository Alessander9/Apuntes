import { mergeAttributes, Node } from '@tiptap/core'
import { ReactNodeViewRenderer } from '@tiptap/react'
import { ResizableImageNode } from './ResizableImageNode'

export interface ImageOptions {
  inline: boolean
  HTMLAttributes: Record<string, any>
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    customImage: {
      setImage: (options: {
        src: string
        alt?: string
        title?: string
        width?: string
        alignment?: 'left' | 'center' | 'right' | 'full'
        isRowItem?: boolean
        offsetX?: number
        offsetY?: number
      }) => ReturnType
    }
  }
}

export const CustomImage = Node.create<ImageOptions>({
  name: 'image',

  addOptions() {
    return {
      inline: false,
      HTMLAttributes: {},
    }
  },

  inline() {
    return this.options.inline
  },

  group: 'block',

  draggable: false,

  selectable: true,

  addAttributes() {
    return {
      src: {
        default: null,
        parseHTML: (element) => element.getAttribute('src'),
        renderHTML: (attributes) => ({
          src: attributes.src,
        }),
      },
      alt: {
        default: null,
        parseHTML: (element) => element.getAttribute('alt'),
        renderHTML: (attributes) => ({
          alt: attributes.alt,
        }),
      },
      title: {
        default: null,
        parseHTML: (element) => element.getAttribute('title'),
        renderHTML: (attributes) => ({
          title: attributes.title,
        }),
      },
      width: {
        default: '60%',
        parseHTML: (element) => element.getAttribute('data-width') || element.style.width || '60%',
        renderHTML: (attributes) => ({
          'data-width': attributes.width,
        }),
      },
      alignment: {
        default: 'center',
        parseHTML: (element) => element.getAttribute('data-alignment') || 'center',
        renderHTML: (attributes) => ({
          'data-alignment': attributes.alignment,
        }),
      },
      isRowItem: {
        default: false,
        parseHTML: (element) => element.getAttribute('data-row-item') === 'true',
        renderHTML: (attributes) => ({
          'data-row-item': attributes.isRowItem ? 'true' : 'false',
        }),
      },
      offsetX: {
        default: 0,
        parseHTML: (element) => Number(element.getAttribute('data-offset-x') || 0),
        renderHTML: (attributes) => ({
          'data-offset-x': String(attributes.offsetX || 0),
        }),
      },
      offsetY: {
        default: 0,
        parseHTML: (element) => Number(element.getAttribute('data-offset-y') || 0),
        renderHTML: (attributes) => ({
          'data-offset-y': String(attributes.offsetY || 0),
        }),
      },
    }
  },

  parseHTML() {
    return [
      {
        tag: 'img[src]',
      },
    ]
  },

  renderHTML({ HTMLAttributes }) {
    return ['img', mergeAttributes(this.options.HTMLAttributes, HTMLAttributes)]
  },

  addNodeView() {
    return ReactNodeViewRenderer(ResizableImageNode)
  },

  addCommands() {
    return {
      setImage:
        (options) =>
        ({ commands }) => {
          return commands.insertContent({
            type: this.name,
            attrs: options,
          })
        },
    }
  },
})
