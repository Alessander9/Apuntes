import { useState } from 'react'
import {
  Download,
  Share,
  PlusSquare,
  Monitor,
  Smartphone,
  CheckCircle2,
  X,
  Sparkles,
} from 'lucide-react'
import { usePWAInstall } from '@/hooks/usePWAInstall'

interface InstallPwaModalProps {
  isOpen: boolean
  onClose: () => void
}

export function InstallPwaModal({ isOpen, onClose }: InstallPwaModalProps) {
  const { isInstallableDirectly, isIOS, isStandalone, promptInstall } = usePWAInstall()
  const [installedSuccess, setInstalledSuccess] = useState(false)

  if (!isOpen) return null

  const handleInstallClick = async () => {
    if (isInstallableDirectly) {
      const result = await promptInstall()
      if (result === 'accepted') {
        setInstalledSuccess(true)
        setTimeout(() => {
          onClose()
        }, 1800)
      }
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-2xl transition-all">
        {/* Header */}
        <div className="relative flex items-center justify-between p-5 pb-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 shadow-md shadow-blue-500/20 text-white font-bold text-lg">
              <img
                src="/pwa-192x192.png"
                alt="Logo Apuntes"
                className="h-11 w-11 rounded-xl object-cover"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none'
                }}
              />
            </div>
            <div>
              <h3 className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1.5">
                Instalar Apuntes
                <Sparkles className="h-4 w-4 text-amber-500" />
              </h3>
              <p className="text-xs text-gray-500 dark:text-slate-400">
                Acceso instantáneo y offline en tu dispositivo
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-600 dark:hover:text-slate-200 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 pt-2 space-y-4">
          {installedSuccess || isStandalone ? (
            <div className="flex flex-col items-center justify-center py-6 text-center space-y-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h4 className="text-sm font-semibold text-gray-900 dark:text-white">
                ¡Aplicación instalada!
              </h4>
              <p className="text-xs text-gray-500 dark:text-slate-400 max-w-xs">
                Ya puedes abrir Apuntes desde tu pantalla de inicio o lista de aplicaciones.
              </p>
            </div>
          ) : (
            <>
              {/* Ventajas */}
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <div className="rounded-xl border border-gray-100 dark:border-slate-800 bg-gray-50/70 dark:bg-slate-800/40 p-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-gray-900 dark:text-white">
                    <Smartphone className="h-3.5 w-3.5 text-blue-600" />
                    <span>Sin navegador</span>
                  </div>
                  <p className="text-[11px] text-gray-500 dark:text-slate-400 mt-1">
                    Experiencia a pantalla completa, rápida y sin barras molestas.
                  </p>
                </div>
                <div className="rounded-xl border border-gray-100 dark:border-slate-800 bg-gray-50/70 dark:bg-slate-800/40 p-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-gray-900 dark:text-white">
                    <Monitor className="h-3.5 w-3.5 text-indigo-600" />
                    <span>Soporte Offline</span>
                  </div>
                  <p className="text-[11px] text-gray-500 dark:text-slate-400 mt-1">
                    Accede a tus notas incluso sin conexión a Internet.
                  </p>
                </div>
              </div>

              {/* Botón directo de instalación (Chrome/Edge/Android) */}
              {isInstallableDirectly && (
                <div className="pt-1">
                  <button
                    onClick={handleInstallClick}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-blue-500/25 hover:bg-blue-700 active:scale-[0.98] transition-all"
                  >
                    <Download className="h-4 w-4" />
                    <span>Instalar en este dispositivo</span>
                  </button>
                </div>
              )}

              {/* Instrucciones específicas si es iOS Safari */}
              {isIOS && (
                <div className="rounded-xl border border-blue-100 dark:border-blue-900/40 bg-blue-50/60 dark:bg-blue-950/20 p-3.5 space-y-2">
                  <p className="text-xs font-semibold text-blue-900 dark:text-blue-300">
                    Instalación en iPhone / iPad (Safari):
                  </p>
                  <ol className="text-xs text-blue-800/90 dark:text-blue-300/80 space-y-1.5 list-decimal pl-4">
                    <li className="flex items-center gap-1.5">
                      <span>Toca el botón</span>
                      <strong className="inline-flex items-center gap-1 rounded bg-white dark:bg-slate-800 px-1.5 py-0.5 border border-blue-200 dark:border-blue-800 text-[11px]">
                        <Share className="h-3 w-3 text-blue-600" /> Compartir
                      </strong>
                      <span>en la barra inferior.</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <span>Desliza y selecciona</span>
                      <strong className="inline-flex items-center gap-1 rounded bg-white dark:bg-slate-800 px-1.5 py-0.5 border border-blue-200 dark:border-blue-800 text-[11px]">
                        <PlusSquare className="h-3 w-3 text-blue-600" /> Añadir a pantalla de inicio
                      </strong>
                    </li>
                    <li>
                      Toca <strong>Añadir</strong> en la esquina superior derecha.
                    </li>
                  </ol>
                </div>
              )}

              {/* Instrucciones para PC/Mac si no saltó directamente */}
              {!isInstallableDirectly && !isIOS && (
                <div className="rounded-xl border border-gray-100 dark:border-slate-800 bg-gray-50/70 dark:bg-slate-800/40 p-3 text-xs text-gray-600 dark:text-slate-300 space-y-1.5">
                  <p className="font-medium text-gray-900 dark:text-white">
                    Instalación desde tu navegador:
                  </p>
                  <p className="text-[11px] text-gray-500 dark:text-slate-400">
                    Haz clic en el icono de <strong>Instalar</strong> en la barra de direcciones de Chrome / Edge (o en el menú ⋮ &gt; &quot;Instalar Apuntes&quot;).
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-gray-100 dark:border-slate-800 px-5 py-3">
          <button
            onClick={onClose}
            className="rounded-lg px-4 py-1.5 text-xs font-medium text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  )
}
