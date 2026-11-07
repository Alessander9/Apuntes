import { useEffect } from 'react'
import { useContextMenuStore } from '@/stores/contextMenu.store'
import { FolderIconBadge } from '@/components/folders/folderConstants'

export function ContextMenu() {
  const { isOpen, x, y, headerTitle, items, closeContextMenu } = useContextMenuStore()

  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeContextMenu()
      }
    }

    const handleScroll = () => closeContextMenu()

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('scroll', handleScroll, true)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('scroll', handleScroll, true)
    }
  }, [isOpen, closeContextMenu])

  if (!isOpen || items.length === 0) return null

  return (
    <>
      {/* Backdrop transparente para cerrar con clic fuera o clic derecho fuera */}
      <div
        className="fixed inset-0 z-40"
        onClick={closeContextMenu}
        onContextMenu={(e) => {
          e.preventDefault()
          closeContextMenu()
        }}
      />

      {/* Menú Contextual Flotante */}
      <div
        style={{ top: y, left: x }}
        className="fixed z-50 w-56 rounded-xl border border-gray-200/90 dark:border-slate-700 bg-white/95 dark:bg-slate-800/95 py-1.5 shadow-2xl backdrop-blur-md text-xs animate-in fade-in zoom-in-95 duration-100"
      >
        {headerTitle && (
          <div className="px-3 py-1.5 border-b border-gray-100 dark:border-slate-700/70 mb-1">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 dark:text-slate-400 truncate">
              {headerTitle}
            </p>
          </div>
        )}

        <div className="max-h-72 overflow-y-auto">
          {items.map((item) => {
            const ItemIcon = item.Icon
            return (
              <div key={item.id}>
                {item.dividerBefore && (
                  <div className="my-1 h-[1px] bg-gray-100 dark:bg-slate-700/70" />
                )}
                <button
                  type="button"
                  onClick={() => {
                    closeContextMenu()
                    item.onClick()
                  }}
                  className={`flex w-full items-center justify-between gap-2 px-3 py-1.5 text-left transition-colors ${
                    item.danger
                      ? 'text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 font-medium'
                      : 'text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-700/70'
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    {item.iconId ? (
                      <FolderIconBadge
                        iconId={item.iconId}
                        className="h-3.5 w-3.5 shrink-0"
                        style={item.iconColor ? { color: item.iconColor } : undefined}
                      />
                    ) : ItemIcon ? (
                      <ItemIcon
                        className="h-3.5 w-3.5 shrink-0"
                        style={item.iconColor ? { color: item.iconColor } : undefined}
                      />
                    ) : null}
                    <span className="truncate">{item.label}</span>
                  </div>

                  {item.badge && (
                    <span className="ml-2 rounded bg-gray-100 dark:bg-slate-700 px-1.5 py-0.5 text-[10px] text-gray-500 dark:text-slate-300">
                      {item.badge}
                    </span>
                  )}
                </button>
              </div>
            )
          })}
        </div>
      </div>
    </>
  )
}

