import React, { useEffect, useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_KEY = 'nenyo_pwa_prompt_dismissed';

export const PwaInstallPrompt: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIos, setIsIos] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [showIosGuide, setShowIosGuide] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const standalone =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    if (standalone) {
      setIsInstalled(true);
      return;
    }

    const ua = window.navigator.userAgent.toLowerCase();
    const iosDetected = /iphone|ipad|ipod/.test(ua);
    setIsIos(iosDetected);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  if (isInstalled || dismissed) return null;

  const handleInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
      return;
    }
    setShowIosGuide((v) => !v);
  };

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // ignore
    }
  };

  return (
    <div
      role="region"
      aria-label="Installer l’application NENYO"
      style={{
        position: 'fixed',
        bottom: 72,
        left: 12,
        right: 12,
        maxWidth: 520,
        margin: '0 auto',
        zIndex: 60,
        padding: '10px 12px',
        borderRadius: 14,
        background: 'linear-gradient(135deg, #0f172a 0%, #3730a3 100%)',
        color: '#ffffff',
        boxShadow: '0 10px 28px rgba(15, 23, 42, 0.28)',
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
          <Smartphone size={18} style={{ flexShrink: 0 }} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 700 }}>Installer l’application NENYO</div>
            <div style={{ fontSize: '0.68rem', opacity: 0.88 }}>
              Accès rapide hors-ligne depuis votre écran d’accueil
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
          <button
            type="button"
            onClick={() => void handleInstall()}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '6px 11px',
              borderRadius: 8,
              border: 'none',
              background: '#ffffff',
              color: '#3730a3',
              fontSize: '0.73rem',
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            <Download size={13} /> {deferredPrompt ? 'Installer' : 'Guide'}
          </button>
          <button
            type="button"
            aria-label="Fermer"
            onClick={handleDismiss}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#e9d5ff',
              cursor: 'pointer',
              padding: 4,
              display: 'flex',
            }}
          >
            <X size={15} />
          </button>
        </div>
      </div>

      {showIosGuide && (
        <div style={{ fontSize: '0.7rem', background: 'rgba(255,255,255,0.14)', padding: '6px 9px', borderRadius: 8 }}>
          {isIos
            ? 'Sur Safari (iPhone/iPad) : touchez l’icône Partager puis « Sur l’écran d’accueil ».'
            : 'Sur Chrome / Android : ouvrez le menu ⋮ puis touchez « Installer l’application » ou « Ajouter à l’écran d’accueil ».'}
        </div>
      )}
    </div>
  );
};
