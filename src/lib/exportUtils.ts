import type { JSONContent } from '@tiptap/react'
import { noteToMarkdown, formatDate } from './utils'

export function noteToHtml(
  title: string,
  content?: JSONContent | null,
  coverUrl?: string | null,
  tags?: string[]
): string {
  const md = noteToMarkdown(title, content)

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title.trim() || 'Nota'}</title>
  <style>
    :root {
      color-scheme: light dark;
      --bg: #ffffff;
      --text: #1e293b;
      --border: #e2e8f0;
      --accent: #2563eb;
      --muted: #64748b;
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #0f172a;
        --text: #f8fafc;
        --border: #334155;
        --accent: #38bdf8;
        --muted: #94a3b8;
      }
    }
    body {
      max-width: 780px;
      margin: 40px auto;
      padding: 0 20px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      line-height: 1.65;
      background: var(--bg);
      color: var(--text);
    }
    h1 { font-size: 2.2rem; margin-bottom: 0.5rem; }
    h2 { font-size: 1.5rem; margin-top: 2rem; }
    h3 { font-size: 1.25rem; margin-top: 1.5rem; }
    .meta { font-size: 0.85rem; color: var(--muted); margin-bottom: 2rem; border-bottom: 1px solid var(--border); padding-bottom: 1rem; }
    .cover { width: 100%; max-height: 320px; object-fit: cover; border-radius: 1rem; margin-bottom: 2rem; }
    .tag { display: inline-block; background: rgba(59, 130, 246, 0.1); color: var(--accent); padding: 2px 8px; border-radius: 6px; font-size: 0.75rem; margin-right: 6px; }
    img { max-width: 100%; border-radius: 0.75rem; }
    pre { background: rgba(0,0,0,0.05); padding: 1rem; border-radius: 0.75rem; overflow-x: auto; }
    blockquote { border-left: 3px solid var(--accent); margin: 1.5rem 0; padding-left: 1rem; color: var(--muted); }
    ul, ol { padding-left: 1.5rem; }
    li { margin-bottom: 0.4rem; }
    hr { border: none; border-top: 1px solid var(--border); margin: 2rem 0; }
  </style>
</head>
<body>
  ${coverUrl ? `<img src="${coverUrl}" alt="Portada" class="cover" />` : ''}
  <h1>${title.trim() || 'Sin título'}</h1>
  <div class="meta">
    <span>Exportado el ${formatDate(new Date().toISOString())}</span>
    ${tags && tags.length ? ` • ${tags.map((t) => `<span class="tag">#${t}</span>`).join('')}` : ''}
  </div>
  <article>
    ${md
      .split('\n')
      .map((line) => {
        if (line.startsWith('# ')) return `<h1>${line.slice(2)}</h1>`
        if (line.startsWith('## ')) return `<h2>${line.slice(3)}</h2>`
        if (line.startsWith('### ')) return `<h3>${line.slice(4)}</h3>`
        if (line.startsWith('- [x] ')) return `<div>☑ ${line.slice(6)}</div>`
        if (line.startsWith('- [ ] ')) return `<div>☐ ${line.slice(6)}</div>`
        if (line.startsWith('- ')) return `<li>${line.slice(2)}</li>`
        if (!line.trim()) return '<br/>'
        return `<p>${line}</p>`
      })
      .join('\n')}
  </article>
</body>
</html>`
}

export function downloadHtmlFile(
  title: string,
  content?: JSONContent | null,
  coverUrl?: string | null,
  tags?: string[]
) {
  const html = noteToHtml(title, content, coverUrl, tags)
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const safeName = (title.trim() || 'nota-sin-titulo')
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/gi, '-')
  link.href = url
  link.download = `${safeName}.html`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function printNoteToPdf() {
  window.print()
}
