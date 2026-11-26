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
  Lock,
  Laptop,
} from 'lucide-react'
import { usePWAInstall } from '@/hooks/usePWAInstall'

interface InstallPwaModalProps {
  isOpen: boolean
  onClose: () => void
}

export function InstallPwaModal({ isOpen, onClose }: InstallPwaModalProps) {
  const {
    isInstallableDirectly,
    isAlreadyInstalled,
    isStandalone,
    isIOS,
    isMac,
    isChrome,
    isEdge,
    isFirefox,
    isSafari,
    promptInstall,
  } = usePWAInstall()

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

  const isDesktopBrowser = (isChrome || isEdge || isMac) && !isIOS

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
                {isAlreadyInstalled ? 'Apuntes ya está instalada' : 'Instalar Apuntes'}
                <Sparkles className="h-4 w-4 text-amber-500" />
              </h3>
              <p className="text-xs text-muted-foreground">
                {isAlreadyInstalled
                  ? 'Aplicación disponible en tu sistema'
                  : 'Acceso instantáneo y offline en tu dispositivo'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal de instalación"
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-surface-hover hover:text-foreground transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          {installedSuccess || isAlreadyInstalled || isStandalone ? (
            <div className="flex flex-col items-center justify-center py-4 text-center space-y-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-semibold text-foreground">
                  ¡Apuntes ya está instalada en tu equipo!
                </h4>
                <p className="text-xs text-muted-foreground max-w-sm leading-relaxed">
                  Esta aplicación ya se encuentra instalada en tu sistema. Puedes abrirla directamente buscando <strong>Apuntes</strong> en tu menú de aplicaciones o haciendo clic en el icono <strong>Abrir en aplicación</strong> en la barra de direcciones de tu navegador.
                </p>
              </div>
              <div className="w-full rounded-xl border border-emerald-200/80 dark:border-emerald-900/50 bg-emerald-50/70 dark:bg-emerald-950/30 p-3 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
                <Laptop className="h-4 w-4 text-emerald-600 shrink-0" />
                <span className="text-[11px] text-left">
                  <strong>Tip:</strong> Puedes fijar Apuntes a tu barra de tareas o Dock para abrirla a pantalla completa sin distracciones ni barras de navegador.
                </span>
              </div>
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
                    Accede y edita tus notas incluso sin conexión a Internet.
                  </p>
                </div>
              </div>

              {/* Botón principal si el navegador permite el prompt nativo directamente */}
              {isInstallableDirectly && (
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={handleInstallClick}
                    disabled={isPrompting}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-blue-500/25 hover:bg-blue-700 active:scale-[0.98] disabled:opacity-50 transition-all cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
                    <span>
                      {isPrompting ? 'Abriendo diálogo...' : 'Instalar Apuntes ahora'}
                    </span>
                  </button>
                  <p className="text-[11px] text-center text-muted-foreground mt-1.5">
                    Se abrirá la ventana emergente de confirmación de tu navegador arriba.
                  </p>
                </div>
              )}

              {/* Guía visual cuando se requiere acción manual desde el navegador */}
              {(!isInstallableDirectly || showManualGuide) && (
                <div className="space-y-2.5">
                  {/* Chrome o Edge Desktop */}
                  {isDesktopBrowser && !isFirefox && (
                    <div className="rounded-xl border border-blue-200/80 dark:border-blue-900/50 bg-blue-50/70 dark:bg-blue-950/30 p-3.5 space-y-2 text-xs">
                      <div className="flex items-center gap-2 font-semibold text-blue-900 dark:text-blue-200">
                        <Info className="h-4 w-4 text-blue-600 shrink-0" />
                        <span>Cómo instalar desde tu navegador en 1 clic:</span>
                      </div>

                      {/* Simulación visual de la barra de direcciones */}
                      <div className="rounded-lg bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-900/60 p-2 flex items-center justify-between text-[11px] text-gray-700 dark:text-gray-300 shadow-2xs">
                        <div className="flex items-center gap-1.5 truncate">
                          <Lock className="h-3 w-3 text-emerald-500 shrink-0" />
                          <span className="truncate">https://apuntes-three.vercel.app</span>
                        </div>
                        <div className="flex items-center gap-1 rounded bg-blue-600 px-2 py-0.5 text-white font-medium text-[10px] shrink-0 animate-pulse">
                          <Download className="h-2.5 w-2.5" />
                          <span>Instalar</span>
                        </div>
                      </div>

                      <div className="space-y-1.5 text-blue-800/90 dark:text-blue-300 text-[11px] leading-relaxed">
                        <div className="flex items-start gap-1.5">
                          <span className="font-bold">1.</span>
                          <span>
                            Mira el <strong>extremo derecho de tu barra de direcciones arriba</strong> y haz clic en el icono <strong>⊕ (Instalar Apuntes)</strong> o <strong>🖥️⤓</strong>.
                          </span>
                        </div>
                        <div className="flex items-start gap-1.5">
                          <span className="font-bold">2.</span>
                          <span>
                            O pulsa el menú del navegador <strong>(⋮ tres puntos)</strong> ➔ <strong>Guardar y compartir</strong> ➔ <strong>Instalar Apuntes...</strong>
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Safari en iOS */}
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

                  {/* Safari en macOS */}
                  {isMac && isSafari && !isIOS && (
                    <div className="rounded-xl border border-blue-200 dark:border-blue-900/40 bg-blue-50/60 dark:bg-blue-950/20 p-3.5 space-y-2 text-xs text-blue-900 dark:text-blue-200">
                      <p className="font-semibold">Instalación en Safari (Mac):</p>
                      <p className="text-[11px] text-blue-800 dark:text-blue-300">
                        En la barra de menús superior de tu Mac, pulsa en <strong>Archivo ➔ Añadir al Dock...</strong> para abrir Apuntes como una aplicación independiente.
                      </p>
                    </div>
                  )}

                  {/* Firefox */}
                  {isFirefox && (
                    <div className="rounded-xl border border-amber-200 dark:border-amber-900/40 bg-amber-50/60 dark:bg-amber-950/20 p-3.5 space-y-2 text-xs text-amber-900 dark:text-amber-200">
                      <p className="font-semibold">Navegador Firefox:</p>
                      <p className="text-[11px] text-amber-800 dark:text-amber-300">
                        Firefox no soporta la instalación directa de aplicaciones web de escritorio. Para instalar Apuntes como app nativa con soporte sin conexión, abre la página en <strong>Google Chrome</strong>, <strong>Microsoft Edge</strong> o <strong>Brave</strong>.
                      </p>
                    </div>
                  )}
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
            className="rounded-lg px-4 py-1.5 text-xs font-medium text-foreground hover:bg-surface-hover transition-colors cursor-pointer"
          >
            {isAlreadyInstalled || installedSuccess ? 'Entendido' : 'Cerrar'}
          </button>
        </div>
      </div>
    </div>
  )
}
