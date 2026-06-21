// PWA Install Prompt Component — prompts users to install the app on their device

import { useState, useEffect } from 'react';
import { X, Download } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Check if app is already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
      return;
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setShowPrompt(true);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setShowPrompt(false);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === 'accepted') {
      setShowPrompt(false);
      setDeferredPrompt(null);
    }
  };

  if (isInstalled || !showPrompt || !deferredPrompt) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-sm animate-in slide-in-from-bottom-4 duration-300"
      style={{ fontFamily: 'Nunito, sans-serif' }}>
      <div className="rounded-xl overflow-hidden shadow-2xl"
        style={{ background: 'linear-gradient(135deg, rgba(230,57,70,0.15), rgba(244,162,97,0.1))', border: '1px solid rgba(230,57,70,0.3)' }}>
        <div className="p-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #e63946, #f4a261)' }}>
                <Download size={20} style={{ color: 'white' }} />
              </div>
              <div>
                <h3 className="text-sm font-bold" style={{ color: '#f0f0f8' }}>
                  Install AniStream
                </h3>
                <p className="text-xs" style={{ color: '#8888aa' }}>
                  Add to your home screen
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowPrompt(false)}
              className="hover:opacity-70 transition-opacity"
              style={{ color: '#8888aa' }}
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setShowPrompt(false)}
              className="flex-1 px-3 py-2 rounded-lg text-xs font-bold transition-all"
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.08)',
                color: '#8888aa',
              }}
            >
              Not Now
            </button>
            <button
              onClick={handleInstall}
              className="flex-1 px-3 py-2 rounded-lg text-xs font-bold transition-all"
              style={{
                background: 'linear-gradient(135deg, #e63946, #f4a261)',
                color: 'white',
                border: 'none',
              }}
            >
              Install
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
