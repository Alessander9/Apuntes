import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Search, X, Sparkles, Loader2, AlertCircle, RefreshCw } from 'lucide-react'
import { giphyService, type GiphyItem } from '@/services/giphy.service'

interface GiphyPickerModalProps {
  isOpen: boolean
  onClose: () => void
  onSelectGif: (item: GiphyItem) => void
}

const QUICK_CATEGORIES = [
  'Tendencias',
  'Reacciones',
  'Memes',
  'Anime',
  'Gatos',
  'Celebración',
  'Café',
  'Trabajo',
]

export function GiphyPickerModal({ isOpen, onClose, onSelectGif }: GiphyPickerModalProps) {
  const [activeTab, setActiveTab] = useState<'gifs' | 'stickers'>('gifs')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('Tendencias')
  const [items, setItems] = useState<GiphyItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  const loadData = useCallback(async (query: string, tab: 'gifs' | 'stickers') => {
    setIsLoading(true)
    setErrorMessage(null)
    try {
      let results: GiphyItem[] = []
      if (!query || query.toLowerCase() === 'tendencias') {
        results = await giphyService.getTrending(27, 0, tab)
      } else {
        results = await giphyService.search(query, 27, 0, tab)
      }
      setItems(results)
    } catch (err: any) {
      console.error('[Giphy Modal]', err)
      setErrorMessage(err.message || 'No se pudieron cargar los GIFs de GIPHY.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Auto focus input on modal open
  useEffect(() => {
    if (isOpen) {
      const focusTimer = setTimeout(() => {
        searchInputRef.current?.focus()
      }, 100)
      return () => clearTimeout(focusTimer)
    }
  }, [isOpen])

  // Fetch data on search change or tab change
  useEffect(() => {
    if (!isOpen) return

    const timer = setTimeout(() => {
      const queryToSearch = searchQuery.trim() || (selectedCategory === 'Tendencias' ? '' : selectedCategory)
      loadData(queryToSearch, activeTab)
    }, searchQuery.trim() ? 380 : 0)

    return () => clearTimeout(timer)
  }, [isOpen, searchQuery, selectedCategory, activeTab, loadData])

  const handleCategoryClick = (cat: string) => {
    setSelectedCategory(cat)
    setSearchQuery('')
  }

  const handleSelect = (item: GiphyItem) => {
    onSelectGif(item)
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative flex flex-col w-full max-w-2xl h-[85vh] max-h-[680px] overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-gray-200/90 dark:border-slate-800 shadow-2xl transition-all">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 dark:border-slate-800 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-pink-500 via-purple-500 to-indigo-500 text-white shadow-sm">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                Insertar GIF animado
              </h3>
              <p className="text-[11px] text-gray-500 dark:text-slate-400">
                Selecciona un GIF para insertarlo directamente en tu apunte
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-600 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Search Bar + Tabs */}
        <div className="p-4 pb-2 border-b border-gray-100 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-slate-500" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={activeTab === 'gifs' ? 'Buscar GIFs en GIPHY...' : 'Buscar Stickers en GIPHY...'}
                className="w-full rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50/70 dark:bg-slate-800/60 pl-9 pr-9 py-2 text-xs text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 focus:outline-hidden transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-slate-300"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Selector GIFs vs Stickers */}
            <div className="flex rounded-xl bg-gray-100 dark:bg-slate-800 p-1 text-xs font-medium">
              <button
                type="button"
                onClick={() => setActiveTab('gifs')}
                className={`rounded-lg px-2.5 py-1 transition-all ${
                  activeTab === 'gifs'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs font-semibold'
                    : 'text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                GIFs
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('stickers')}
                className={`rounded-lg px-2.5 py-1 transition-all ${
                  activeTab === 'stickers'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs font-semibold'
                    : 'text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                Stickers
              </button>
            </div>
          </div>

          {/* Quick Categories chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
            {QUICK_CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat && !searchQuery
              return (
                <button
                  key={cat}
                  onClick={() => handleCategoryClick(cat)}
                  className={`shrink-0 rounded-lg px-2.5 py-1 font-medium transition-all ${
                    isSelected
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-gray-100 dark:bg-slate-800/80 text-gray-600 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {cat}
                </button>
              )
            })}
          </div>
        </div>

        {/* Content / Masonry-style Grid */}
        <div className="flex-1 overflow-y-auto p-4 scrollbar-thin">
          {errorMessage ? (
            <div className="flex flex-col items-center justify-center h-full py-12 text-center">
              <AlertCircle className="h-8 w-8 text-red-500 mb-2" />
              <p className="text-xs font-medium text-gray-800 dark:text-slate-200">{errorMessage}</p>
              <button
                onClick={() => {
                  const q = searchQuery.trim() || (selectedCategory === 'Tendencias' ? '' : selectedCategory)
                  loadData(q, activeTab)
                }}
                className="mt-3 flex items-center gap-1.5 rounded-lg bg-gray-100 dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-gray-700 dark:text-slate-300 hover:bg-gray-200 transition-colors"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Reintentar</span>
              </button>
            </div>
          ) : isLoading && items.length === 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {Array.from({ length: 9 }).map((_, i) => (
                <div
                  key={i}
                  className="h-32 rounded-xl bg-gray-100 dark:bg-slate-800 animate-pulse"
                />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full py-12 text-center text-gray-400 dark:text-slate-500">
              <Search className="h-8 w-8 mb-2 opacity-50" />
              <p className="text-xs">No se encontraron resultados para esta búsqueda</p>
            </div>
          ) : (
            <div className="columns-2 sm:columns-3 gap-3 space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  className="group relative cursor-pointer overflow-hidden rounded-xl bg-gray-100 dark:bg-slate-800 border border-gray-100 dark:border-slate-800/80 hover:shadow-lg hover:border-blue-500/50 transition-all break-inside-avoid"
                >
                  <img
                    src={item.previewUrl}
                    alt={item.title}
                    loading="lazy"
                    className="w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2.5">
                    <p className="text-[11px] font-medium text-white truncate drop-shadow-sm">
                      {item.title || 'Insertar GIF'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer with Giphy Attribution & Status */}
        <div className="flex items-center justify-between border-t border-gray-100 dark:border-slate-800 bg-gray-50/70 dark:bg-slate-900/60 px-5 py-2.5 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400 dark:text-slate-500">
              Powered by
            </span>
            <div className="flex items-center gap-1 font-black text-xs tracking-wider text-gray-900 dark:text-white">
              <span className="text-[#00ff99]">G</span>
              <span className="text-[#00ccff]">I</span>
              <span className="text-[#9933ff]">P</span>
              <span className="text-[#ff6666]">H</span>
              <span className="text-[#fff35c]">Y</span>
            </div>
          </div>

          <div className="text-[11px] text-gray-400 dark:text-slate-500">
            {isLoading ? (
              <span className="flex items-center gap-1 text-blue-600 dark:text-blue-400">
                <Loader2 className="h-3 w-3 animate-spin" />
                Cargando...
              </span>
            ) : (
              <span>{items.length} resultados</span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
