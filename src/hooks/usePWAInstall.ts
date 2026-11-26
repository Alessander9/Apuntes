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

function getStoredPrompt(): BeforeInstallPromptEvent | null {
  if (typeof window !== 'undefined' && window.__pwaInstallPrompt) {
    return window.__pwaInstallPrompt
  }
  return null
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(getStoredPrompt)
  const [isStandalone, setIsStandalone] = useState<boolean>(getInitialStandalone)
  const [isInstalled, setIsInstalled] = useState<boolean>(getInitialStandalone)
  const [isIOS] = useState<boolean>(getInitialIOS)

  useEffect(() => {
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
      setDeferredPrompt(null)
      if (typeof window !== 'undefined') {
        window.__pwaInstallPrompt = null
      }
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('pwa-prompt-ready', syncGlobalPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)

    return () => {
      mediaQuery.removeEventListener('change', handleDisplayModeChange)
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('pwa-prompt-ready', syncGlobalPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])

  const promptInstall = useCallback(async (): Promise<'accepted' | 'dismissed' | 'manual'> => {
    const prompt = deferredPrompt || (typeof window !== 'undefined' ? window.__pwaInstallPrompt : null)

    if (prompt) {
      try {
        await prompt.prompt()
        const choice = await prompt.userChoice
        if (choice.outcome === 'accepted') {
          setIsInstalled(true)
          setIsStandalone(true)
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

  return {
    canInstall: !isStandalone && (Boolean(deferredPrompt) || isIOS),
    isInstallableDirectly: Boolean(deferredPrompt || (typeof window !== 'undefined' && window.__pwaInstallPrompt)),
    isIOS,
    isInstalled,
    isStandalone,
    promptInstall,
  }
}
