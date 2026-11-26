import { useState } from 'react'
import { Download, Sparkles, CheckCircle2, ArrowUpRight } from 'lucide-react'
import { usePWAInstall } from '@/hooks/usePWAInstall'
import { InstallPwaModal } from './InstallPwaModal'

export function InstallSidebarItem() {
  const { isStandalone, isAlreadyInstalled, promptInstall } = usePWAInstall()
  const [modalOpen, setModalOpen] = useState(false)
  const [isPrompting, setIsPrompting] = useState(false)

  // Si ya se está ejecutando en ventana independiente (standalone), no mostrar botón redundante
  if (isStandalone) {
    return null
  }

  const handleClick = async () => {
    setIsPrompting(true)
    try {
      const outcome = await promptInstall()
      if (outcome === 'accepted') {
        return
      }
      // Si el navegador no permite el diálogo automático o fue manual o dismissed, abrir modal
      setModalOpen(true)
    } finally {
      setIsPrompting(false)
    }
  }

  return (
    <>
      <div className="pt-2 pb-1">
        <button
          type="button"
          onClick={handleClick}
          disabled={isPrompting}
          className="group flex w-full items-center justify-between rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:to-indigo-950/30 border border-blue-100 dark:border-blue-900/40 px-2.5 py-2 text-xs font-semibold text-blue-700 dark:text-blue-300 hover:shadow-sm hover:border-blue-200 dark:hover:border-blue-800 transition-all cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-600 text-white shadow-xs">
              {isAlreadyInstalled ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-white" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
            </div>
            <span>
              {isPrompting
                ? 'Conectando...'
                : isAlreadyInstalled
                ? 'App ya instalada'
                : 'Instalar Aplicación'}
            </span>
          </div>
          {isAlreadyInstalled ? (
            <ArrowUpRight className="h-3.5 w-3.5 text-blue-500 opacity-80 group-hover:translate-x-0.5 transition-transform" />
          ) : (
            <Sparkles className="h-3.5 w-3.5 text-blue-500 opacity-80 group-hover:scale-110 transition-transform" />
          )}
        </button>
      </div>

      <InstallPwaModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  )
}
