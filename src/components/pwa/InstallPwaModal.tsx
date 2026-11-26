import { useState, useEffect } from 'react'
import {
  Download,
  Share,
  PlusSquare,
  Monitor,
  Smartphone,
  CheckCircle2,
  X,
  Sparkles,
  Info,
} from 'lucide-react'
import { usePWAInstall } from '@/hooks/usePWAInstall'

interface InstallPwaModalProps {
  isOpen: boolean
  onClose: () => void
}

export function InstallPwaModal({ isOpen, onClose }: InstallPwaModalProps) {
  const { isInstallableDirectly, isIOS, isStandalone, promptInstall } = usePWAInstall()
  const [installedSuccess, setInstalledSuccess] = useState(false)
  const [isPrompting, setIsPrompting] = useState(false)
  const [showManualGuide, setShowManualGuide] = useState(false)

  // Cerrar al pulsar Escape
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleInstallClick = async () => {
    setIsPrompting(true)
    try {
      const result = await promptInstall()
      if (result === 'accepted') {
        setInstalledSuccess(true)
        setTimeout(() => {
          onClose()
        }, 1800)
        return
      }
      // Si el navegador no permite el diálogo programático o fue manual
      setShowManualGuide(true)
    } catch (err) {
      console.warn('[PWA] Error al instalar:', err)
      setShowManualGuide(true)
    } finally {
      setIsPrompting(false)
    }
  }

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md overflow-hidden rounded-2xl bg-surface-card border border-border shadow-2xl transition-all text-foreground"
      >
        {/* Header */}
        <div className="relative flex items-center justify-between p-5 pb-3 border-b border-border">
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
              <h3 className="text-base font-semibold text-foreground flex items-center gap-1.5">
                Instalar Apuntes
                <Sparkles className="h-4 w-4 text-amber-500" />
              </h3>
              <p className="text-xs text-muted-foreground">
                Acceso instantáneo y offline en tu dispositivo
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal de instalación"
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-surface-hover hover:text-foreground transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          {installedSuccess || isStandalone ? (
            <div className="flex flex-col items-center justify-center py-6 text-center space-y-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h4 className="text-sm font-semibold text-foreground">
                ¡Aplicación instalada con éxito!
              </h4>
              <p className="text-xs text-muted-foreground max-w-xs">
                Ya puedes abrir Apuntes directamente desde tu pantalla de inicio o escritorio sin necesidad del navegador.
              </p>
            </div>
          ) : (
            <>
              {/* Ventajas */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-border bg-surface-sidebar/40 p-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                    <Smartphone className="h-3.5 w-3.5 text-blue-600" />
                    <span>Sin navegador</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    Experiencia a pantalla completa, rápida y sin barras molestas.
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-surface-sidebar/40 p-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                    <Monitor className="h-3.5 w-3.5 text-indigo-600" />
                    <span>Soporte Offline</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    Accede a tus notas incluso sin conexión a Internet.
                  </p>
                </div>
              </div>

              {/* Botón principal de instalación (SIEMPRE DISPONIBLE Y ACTIVO) */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleInstallClick}
                  disabled={isPrompting}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-blue-500/25 hover:bg-blue-700 active:scale-[0.98] disabled:opacity-50 transition-all cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  <span>
                    {isPrompting
                      ? 'Abriendo instalador...'
                      : isInstallableDirectly
                      ? 'Instalar en este dispositivo'
                      : 'Activar instalación en navegador'}
                  </span>
                </button>
              </div>

              {/* Guía visual interactiva si el navegador requiere acción manual o es iOS */}
              {(showManualGuide || !isInstallableDirectly) && !isIOS && (
                <div className="rounded-xl border border-blue-200/80 dark:border-blue-900/50 bg-blue-50/70 dark:bg-blue-950/30 p-3.5 space-y-2 text-xs">
                  <div className="flex items-center gap-2 font-semibold text-blue-900 dark:text-blue-200">
                    <Info className="h-4 w-4 text-blue-600 shrink-0" />
                    <span>¿Cómo instalar desde tu navegador actual?</span>
                  </div>
                  <div className="space-y-1.5 text-blue-800/90 dark:text-blue-300 text-[11px] leading-relaxed">
                    <div className="flex items-start gap-1.5">
                      <span className="font-bold">1.</span>
                      <span>
                        En <strong>Chrome o Edge</strong>: mira la esquina derecha de la <strong>barra de direcciones arriba</strong> y haz clic en el icono <strong>⊕ (Instalar Apuntes)</strong> o <strong>⤓</strong>.
                      </span>
                    </div>
                    <div className="flex items-start gap-1.5">
                      <span className="font-bold">2.</span>
                      <span>
                        O abre el menú del navegador <strong>(⋮)</strong> arriba a la derecha y selecciona <strong>"Instalar Apuntes..."</strong>.
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Instrucciones específicas si es iOS Safari */}
              {isIOS && (
                <div className="rounded-xl border border-blue-200 dark:border-blue-900/40 bg-blue-50/60 dark:bg-blue-950/20 p-3.5 space-y-2">
                  <p className="text-xs font-semibold text-blue-900 dark:text-blue-300">
                    Instalación en iPhone / iPad (Safari):
                  </p>
                  <ol className="text-xs text-blue-800/90 dark:text-blue-300/80 space-y-1.5 list-decimal pl-4">
                    <li className="flex items-center gap-1.5">
                      <span>Toca el botón</span>
                      <strong className="inline-flex items-center gap-1 rounded bg-surface-card px-1.5 py-0.5 border border-border text-[11px]">
                        <Share className="h-3 w-3 text-blue-600" /> Compartir
                      </strong>
                      <span>en la barra inferior.</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <span>Desliza y selecciona</span>
                      <strong className="inline-flex items-center gap-1 rounded bg-surface-card px-1.5 py-0.5 border border-border text-[11px]">
                        <PlusSquare className="h-3 w-3 text-blue-600" /> Añadir a pantalla de inicio
                      </strong>
                    </li>
                    <li>
                      Toca <strong>Añadir</strong> en la esquina superior derecha.
                    </li>
                  </ol>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-border px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-1.5 text-xs font-medium text-foreground hover:bg-surface-hover transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  )
}
