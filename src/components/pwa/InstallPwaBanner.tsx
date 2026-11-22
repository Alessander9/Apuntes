import { useState, useEffect } from 'react'
import { Download, X, Smartphone } from 'lucide-react'
import { usePWAInstall } from '@/hooks/usePWAInstall'
import { InstallPwaModal } from './InstallPwaModal'

export function InstallPwaBanner() {
  const { isStandalone, isInstallableDirectly, promptInstall, isIOS } = usePWAInstall()
  const [showBanner, setShowBanner] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    // Only show if not in standalone and user hasn't dismissed it in the last 7 days
    if (isStandalone) return

    const dismissedUntil = localStorage.getItem('apuntes_pwa_dismissed')
    if (dismissedUntil && Date.now() < Number(dismissedUntil)) {
      return
    }

    // Show after a gentle 2.5s delay to avoid layout shift on initial load
    const timer = setTimeout(() => {
      setShowBanner(true)
    }, 2500)

    return () => clearTimeout(timer)
  }, [isStandalone])

  const handleDismiss = () => {
    setShowBanner(false)
    // Dismiss for 7 days
    localStorage.setItem('apuntes_pwa_dismissed', String(Date.now() + 7 * 24 * 60 * 60 * 1000))
  }

  const handleInstall = async () => {
    if (isInstallableDirectly) {
      const res = await promptInstall()
      if (res === 'accepted') {
        setShowBanner(false)
      } else {
        setModalOpen(true)
      }
    } else {
      setModalOpen(true)
    }
  }

  if (!showBanner || isStandalone) return null

  return (
    <>
      <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-4 z-40 sm:max-w-md animate-in slide-in-from-bottom-5 duration-300">
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-3.5 shadow-xl border border-gray-200/80 dark:border-slate-800 text-gray-900 dark:text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-500/20">
              <Smartphone className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold leading-tight">
                Instalar Apuntes en tu {isIOS ? 'iPhone / iPad' : 'dispositivo'}
              </p>
              <p className="text-[11px] text-gray-500 dark:text-slate-400 leading-tight mt-0.5">
                Úsala como app nativa a pantalla completa y sin conexión.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={handleInstall}
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-blue-700 active:scale-95 transition-all"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Instalar</span>
            </button>
            <button
              onClick={handleDismiss}
              aria-label="Cerrar aviso de instalación"
              className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-600 dark:hover:text-slate-200 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <InstallPwaModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  )
}
