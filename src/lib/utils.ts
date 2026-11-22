import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { JSONContent } from '@tiptap/react'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const isToday = date.toDateString() === now.toDateString()

  if (isToday) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  const isCurrentYear = date.getFullYear() === now.getFullYear()
  if (isCurrentYear) {
    return date.toLocaleDateString([], { day: 'numeric', month: 'short' })
  }

  return date.toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' })
}

export function extractPlainText(node?: JSONContent | null): string {
  if (!node) return ''
  if (node.text) return node.text
  if (node.content && Array.isArray(node.content)) {
    return node.content.map(extractPlainText).join(' ')
  }
  return ''
}

export function getNoteStats(content?: JSONContent | null) {
  const text = extractPlainText(content).trim()
  const chars = text.length
  const words = text ? text.split(/\s+/).filter(Boolean).length : 0
  const readingMinutes = Math.max(1, Math.ceil(words / 200))
  const tasks = getTaskStats(content)
  return { words, chars, readingMinutes, tasks }
}

export function extractFirstImage(node?: JSONContent | string | null): string | null {
  if (!node) return null
  if (typeof node === 'string') {
    try {
      const parsed = JSON.parse(node)
      return extractFirstImage(parsed)
    } catch {
      const match = node.match(/(?:src=["']|https?:\/\/[^\s"'<>]+\.(?:gif|png|jpe?g|webp|svg)[^\s"'<>]*)/i)
      return match ? match[0].replace(/^src=["']/, '') : null
    }
  }
  if (node.type === 'image' && node.attrs?.src) {
    return String(node.attrs.src)
  }
  if (node.content && Array.isArray(node.content)) {
    for (const child of node.content) {
      const found = extractFirstImage(child)
      if (found) return found
    }
  }
  return null
}

export function getTaskStats(node?: JSONContent | null): { total: number; completed: number } {
  let total = 0
  let completed = 0

  const walk = (n?: JSONContent | null) => {
    if (!n) return
    if (n.type === 'taskItem') {
      total++
      if (n.attrs?.checked) completed++
    }
    if (n.content && Array.isArray(n.content)) {
      n.content.forEach(walk)
    }
  }

  walk(node)
  return { total, completed }
}

export function noteToMarkdown(title: string, content?: JSONContent | null): string {
  const lines: string[] = []
  if (title.trim()) {
    lines.push(`# ${title.trim()}\n`)
  }

  const renderNode = (node: JSONContent): string => {
    if (!node) return ''
    if (node.type === 'text') {
      let t = node.text || ''
      if (node.marks) {
        for (const mark of node.marks) {
          if (mark.type === 'bold') t = `**${t}**`
          if (mark.type === 'italic') t = `*${t}*`
        }
      }
      return t
    }
    const childrenText = (node.content || []).map(renderNode).join('')

    switch (node.type) {
      case 'heading': {
        const level = node.attrs?.level || 1
        return `${'#'.repeat(level)} ${childrenText}\n`
      }
      case 'paragraph':
        return `${childrenText}\n`
      case 'bulletList':
        return (node.content || [])
          .map((item) => `- ${renderNode(item).trim()}`)
          .join('\n') + '\n'
      case 'orderedList':
        return (node.content || [])
          .map((item, idx) => `${idx + 1}. ${renderNode(item).trim()}`)
          .join('\n') + '\n'
      case 'listItem':
        return childrenText
      case 'taskItem': {
        const mark = node.attrs?.checked ? '[x]' : '[ ]'
        return `- ${mark} ${childrenText.trim()}\n`
      }
      case 'horizontalRule':
        return `\n---\n`
      case 'image':
        return `\n![${node.attrs?.alt || 'Imagen'}](${node.attrs?.src || ''})\n`
      default:
        return childrenText
    }
  }

  if (content?.content) {
    for (const block of content.content) {
      lines.push(renderNode(block))
    }
  }

  return lines.join('\n').trim() + '\n'
}

export function downloadMarkdownFile(title: string, content?: JSONContent | null) {
  const md = noteToMarkdown(title, content)
  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const safeName = (title.trim() || 'nota-sin-titulo')
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/gi, '-')
  link.href = url
  link.download = `${safeName}.md`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export async function copyNoteToClipboard(title: string, content?: JSONContent | null) {
  const text = `${title ? title + '\n\n' : ''}${extractPlainText(content).trim()}`
  await navigator.clipboard.writeText(text)
}
