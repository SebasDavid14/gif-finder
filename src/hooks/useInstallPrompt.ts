import { useEffect, useState } from 'react'

const isRunningStandalone = (): boolean =>
  window.matchMedia('(display-mode: standalone)').matches

const isIOSDevice = (): boolean => /iphone|ipad|ipod/i.test(navigator.userAgent)

export const useInstallPrompt = () => {
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null)
  const [isInstalled, setIsInstalled] = useState(() => isRunningStandalone())

  useEffect(() => {
    const handleBeforeInstallPrompt = (event: BeforeInstallPromptEvent) => {
      event.preventDefault()
      setInstallEvent(event)
    }

    const handleAppInstalled = () => {
      setIsInstalled(true)
      setInstallEvent(null)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])

  const promptInstall = async () => {
    if (!installEvent) return

    await installEvent.prompt()
    const { outcome } = await installEvent.userChoice

    if (outcome === 'accepted') {
      setIsInstalled(true)
    }

    setInstallEvent(null)
  }

  return {
    canInstall: installEvent !== null && !isInstalled,
    showIOSHint: isIOSDevice() && !isInstalled,
    promptInstall,
  }
}