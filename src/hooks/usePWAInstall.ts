import { useState, useEffect, useCallback } from 'react'

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[]
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed'
    platform: string
  }>
  prompt(): Promise<void>
}

declare global {
  interface Window {
    __pwaInstallPrompt?: BeforeInstallPromptEvent | null
    __pwaAlreadyInstalled?: boolean
  }
}

function getInitialStandalone(): boolean {
  if (typeof window === 'undefined') return false
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true ||
    document.referrer.includes('android-app://')
  )
}

function getInitialIOS(): boolean {
  if (typeof window === 'undefined') return false
  const ua = window.navigator.userAgent.toLowerCase()
  return /iphone|ipad|ipod/.test(ua) && !(window as unknown as { MSStream?: unknown }).MSStream
}

function getInitialMac(): boolean {
  if (typeof window === 'undefined') return false
  return /macintosh|mac os x/i.test(window.navigator.userAgent) && !getInitialIOS()
}

function getInitialWindows(): boolean {
  if (typeof window === 'undefined') return false
  return /windows/i.test(window.navigator.userAgent)
}

function getInitialAndroid(): boolean {
  if (typeof window === 'undefined') return false
  return /android/i.test(window.navigator.userAgent)
}

function getInitialEdge(): boolean {
  if (typeof window === 'undefined') return false
  return /edg\//i.test(window.navigator.userAgent)
}

function getInitialChrome(): boolean {
  if (typeof window === 'undefined') return false
  const ua = window.navigator.userAgent
  return /chrome|chromium/i.test(ua) && !getInitialEdge() && !/opr|opera/i.test(ua)
}

function getInitialFirefox(): boolean {
  if (typeof window === 'undefined') return false
  return /firefox|fxios/i.test(window.navigator.userAgent)
}

function getInitialSafari(): boolean {
  if (typeof window === 'undefined') return false
  const ua = window.navigator.userAgent
  return (
    getInitialIOS() ||
    (/safari/i.test(ua) && !/chrome|chromium|edg|opr|opera|firefox/i.test(ua))
  )
}

function getStoredPrompt(): BeforeInstallPromptEvent | null {
  if (typeof window !== 'undefined' && window.__pwaInstallPrompt) {
    return window.__pwaInstallPrompt
  }
  return null
}

function getInitialAlreadyInstalled(): boolean {
  if (typeof window === 'undefined') return false
  return Boolean(window.__pwaAlreadyInstalled)
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(getStoredPrompt)
  const [isStandalone, setIsStandalone] = useState<boolean>(getInitialStandalone)
  const [isInstalled, setIsInstalled] = useState<boolean>(getInitialStandalone)
  const [isAlreadyInstalled, setIsAlreadyInstalled] = useState<boolean>(getInitialAlreadyInstalled)

  const [isIOS] = useState<boolean>(getInitialIOS)
  const [isMac] = useState<boolean>(getInitialMac)
  const [isWindows] = useState<boolean>(getInitialWindows)
  const [isAndroid] = useState<boolean>(getInitialAndroid)
  const [isChrome] = useState<boolean>(getInitialChrome)
  const [isEdge] = useState<boolean>(getInitialEdge)
  const [isFirefox] = useState<boolean>(getInitialFirefox)
  const [isSafari] = useState<boolean>(getInitialSafari)

  useEffect(() => {
    // 1. Verificar si la app ya fue instalada previamente mediante getInstalledRelatedApps
    if (typeof navigator !== 'undefined' && 'getInstalledRelatedApps' in navigator) {
      const navWithApps = navigator as unknown as {
        getInstalledRelatedApps?: () => Promise<unknown[]>
      }
      if (typeof navWithApps.getInstalledRelatedApps === 'function') {
        navWithApps
          .getInstalledRelatedApps()
          .then((apps) => {
            if (Array.isArray(apps) && apps.length > 0) {
              setIsAlreadyInstalled(true)
              setIsInstalled(true)
              if (typeof window !== 'undefined') {
                window.__pwaAlreadyInstalled = true
              }
            }
          })
          .catch(() => {
            // Silencioso si el navegador no permite la verificación
          })
      }
    }

    const syncGlobalPrompt = () => {
      if (typeof window !== 'undefined' && window.__pwaInstallPrompt) {
        setDeferredPrompt(window.__pwaInstallPrompt)
      }
    }

    // Escuchar cambios de display-mode (standalone)
    const mediaQuery = window.matchMedia('(display-mode: standalone)')
    const handleDisplayModeChange = (e: MediaQueryListEvent) => {
      setIsStandalone(e.matches)
      if (e.matches) {
        setIsInstalled(true)
        setIsAlreadyInstalled(true)
      }
    }
    mediaQuery.addEventListener('change', handleDisplayModeChange)

    // Capturar evento beforeinstallprompt nativo del navegador
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      const promptEvent = e as BeforeInstallPromptEvent
      if (typeof window !== 'undefined') {
        window.__pwaInstallPrompt = promptEvent
      }
      setDeferredPrompt(promptEvent)
    }

    // Escuchar cuando la app ya fue instalada
    const handleAppInstalled = () => {
      setIsInstalled(true)
      setIsStandalone(true)
      setIsAlreadyInstalled(true)
      setDeferredPrompt(null)
      if (typeof window !== 'undefined') {
        window.__pwaInstallPrompt = null
        window.__pwaAlreadyInstalled = true
      }
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('pwa-prompt-ready', syncGlobalPrompt)
    window.addEventListener('pwa-installed', handleAppInstalled)
    window.addEventListener('appinstalled', handleAppInstalled)

    return () => {
      mediaQuery.removeEventListener('change', handleDisplayModeChange)
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('pwa-prompt-ready', syncGlobalPrompt)
      window.removeEventListener('pwa-installed', handleAppInstalled)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])

  const promptInstall = useCallback(async (): Promise<'accepted' | 'dismissed' | 'manual'> => {
    let prompt = deferredPrompt || (typeof window !== 'undefined' ? window.__pwaInstallPrompt : null)

    // Si aún no está disponible en memoria, dar una pequeña ventana de gracia (hasta 1.2s)
    if (!prompt && typeof window !== 'undefined') {
      prompt = await new Promise<BeforeInstallPromptEvent | null>((resolve) => {
        const timeout = setTimeout(() => resolve(null), 1200)
        const handler = () => {
          clearTimeout(timeout)
          window.removeEventListener('pwa-prompt-ready', handler)
          resolve(window.__pwaInstallPrompt || null)
        }
        window.addEventListener('pwa-prompt-ready', handler)
      })
    }

    if (prompt) {
      try {
        await prompt.prompt()
        const choice = await prompt.userChoice
        if (choice.outcome === 'accepted') {
          setIsInstalled(true)
          setIsStandalone(true)
          setIsAlreadyInstalled(true)
        }
        setDeferredPrompt(null)
        if (typeof window !== 'undefined') {
          window.__pwaInstallPrompt = null
        }
        return choice.outcome
      } catch (err) {
        console.warn('[PWA] Error al invocar promptInstall:', err)
      }
    }

    return 'manual'
  }, [deferredPrompt])

  const isInstallableDirectly = Boolean(
    deferredPrompt || (typeof window !== 'undefined' && window.__pwaInstallPrompt),
  )

  return {
    canInstall: !isStandalone && !isAlreadyInstalled,
    isInstallableDirectly,
    isAlreadyInstalled,
    isInstalled,
    isStandalone,
    isIOS,
    isMac,
    isWindows,
    isAndroid,
    isChrome,
    isEdge,
    isFirefox,
    isSafari,
    promptInstall,
  }
}
