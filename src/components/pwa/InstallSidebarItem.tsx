import { useState } from 'react'
import { Download, Sparkles } from 'lucide-react'
import { usePWAInstall } from '@/hooks/usePWAInstall'
import { InstallPwaModal } from './InstallPwaModal'

export function InstallSidebarItem() {
  const { isStandalone, isInstallableDirectly, promptInstall } = usePWAInstall()
  const [modalOpen, setModalOpen] = useState(false)

  // If already installed and running standalone, don't show the button
  if (isStandalone) {
    return null
  }

  const handleClick = async () => {
    if (isInstallableDirectly) {
      const result = await promptInstall()
      if (result !== 'accepted') {
        setModalOpen(true)
      }
    } else {
      setModalOpen(true)
    }
  }

  return (
    <>
      <div className="pt-2 pb-1">
        <button
          onClick={handleClick}
          className="group flex w-full items-center justify-between rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:to-indigo-950/30 border border-blue-100 dark:border-blue-900/40 px-2.5 py-2 text-xs font-semibold text-blue-700 dark:text-blue-300 hover:shadow-sm hover:border-blue-200 dark:hover:border-blue-800 transition-all"
        >
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-600 text-white shadow-xs">
              <Download className="h-3.5 w-3.5" />
            </div>
            <span>Instalar Aplicación</span>
          </div>
          <Sparkles className="h-3.5 w-3.5 text-blue-500 opacity-80 group-hover:scale-110 transition-transform" />
        </button>
      </div>

      <InstallPwaModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  )
}
