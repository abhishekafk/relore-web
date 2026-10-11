import { useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { X, Share, PlusSquare, ArrowRight, Check, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const STORAGE_KEY = 'relore_pwa_prompt_dismissed_until';
const SNOOZE_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export function InstallAppPrompt() {
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  const [isOpen, setIsOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [installedSuccess, setInstalledSuccess] = useState(false);

  // Check if app is already running standalone
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const checkStandalone = () => {
      const isStandaloneMode =
        (typeof window.matchMedia === 'function' &&
          window.matchMedia('(display-mode: standalone)').matches) ||
        // iOS legacy standalone property
        (window.navigator as unknown as { standalone?: boolean }).standalone === true;
      setIsInstalled(Boolean(isStandaloneMode));
    };

    checkStandalone();
    const mediaQuery =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(display-mode: standalone)')
        : null;
    mediaQuery?.addEventListener('change', checkStandalone);

    // Detect iOS devices (including iPadOS)
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice =
      /iphone|ipad|ipod/.test(userAgent) ||
      (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);
    setIsIos(isIosDevice);

    // Capture standard PWA install prompt for Chromium / Android
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      mediaQuery?.removeEventListener('change', checkStandalone);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  // Helper to test if prompt is currently snoozed
  const isSnoozed = useCallback(() => {
    try {
      const dismissedUntil = localStorage.getItem(STORAGE_KEY);
      if (!dismissedUntil) return false;
      return Date.now() < parseInt(dismissedUntil, 10);
    } catch {
      return false;
    }
  }, []);

  const dismissPrompt = useCallback((snooze = true) => {
    setIsOpen(false);
    if (snooze) {
      try {
        localStorage.setItem(STORAGE_KEY, (Date.now() + SNOOZE_DURATION_MS).toString());
      } catch {
        // ignore storage errors
      }
    }
  }, []);

  const openPrompt = useCallback(() => {
    if (isInstalled) return;
    setIsOpen(true);
  }, [isInstalled]);

  // Listen for custom trigger events (e.g. reel saved, or manual trigger from settings)
  useEffect(() => {
    const handleReelSaved = () => {
      // Show 2.5s after user saves a reel, if not installed and not snoozed
      if (!isInstalled && !isSnoozed()) {
        setTimeout(() => {
          openPrompt();
        }, 2500);
      }
    };

    const handleManualOpen = () => {
      openPrompt();
    };

    window.addEventListener('relore-reel-saved', handleReelSaved);
    window.addEventListener('relore-open-install-prompt', handleManualOpen);

    return () => {
      window.removeEventListener('relore-reel-saved', handleReelSaved);
      window.removeEventListener('relore-open-install-prompt', handleManualOpen);
    };
  }, [isInstalled, isSnoozed, openPrompt]);

  // Timer trigger: 35 seconds of activity in the app dashboard
  useEffect(() => {
    // Only trigger inside authenticated dashboard routes (/app, etc.)
    const isDashboard = location.pathname.startsWith('/app');
    if (!isAuthenticated || !isDashboard || isInstalled || isSnoozed()) {
      return;
    }

    const timer = setTimeout(() => {
      openPrompt();
    }, 35000); // 35 seconds

    return () => clearTimeout(timer);
  }, [isAuthenticated, location.pathname, isInstalled, isSnoozed, openPrompt]);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choiceResult = await deferredPrompt.userChoice;
        if (choiceResult.outcome === 'accepted') {
          setInstalledSuccess(true);
          setTimeout(() => {
            dismissPrompt(false);
          }, 2000);
        } else {
          dismissPrompt(true);
        }
      } catch (err) {
        console.error('Install prompt error:', err);
        dismissPrompt(true);
      }
    } else {
      dismissPrompt(true);
    }
  };

  if (!isOpen || isInstalled) return null;

  return (
    <div
      className="fixed bottom-20 sm:bottom-6 left-4 right-4 sm:left-auto sm:right-6 sm:w-[400px] z-[70] animate-in fade-in slide-in-from-bottom-5 duration-300"
      role="dialog"
      aria-labelledby="pwa-install-title"
    >
      <div className="bg-[#FAF7EE] border-2 border-ink rounded-[28px] sticker-shadow-lg p-5 sm:p-6 text-ink relative overflow-hidden">
        {/* Close Button */}
        <button
          onClick={() => dismissPrompt(true)}
          className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-black/5 active-press transition-colors text-ink/60 hover:text-ink cursor-pointer"
          aria-label="Dismiss install prompt"
        >
          <X className="w-4 h-4" />
        </button>

        {installedSuccess ? (
          <div className="flex flex-col items-center justify-center py-4 text-center">
            <div className="w-12 h-12 rounded-full bg-[#D4F4DF] border-2 border-ink sticker-shadow flex items-center justify-center text-accent mb-3">
              <Check className="w-6 h-6 stroke-[2.5]" />
            </div>
            <h3 className="font-fraunces font-bold text-lg text-ink mb-1">
              Added to Home Screen! ✦
            </h3>
            <p className="text-xs font-sans text-ink/75">
              Relore is now ready right on your home screen.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {/* Header with App Icon */}
            <div className="flex items-center gap-3.5 pr-6">
              <img
                src="/apple-touch-icon.png"
                alt="Relore app icon"
                className="w-12 h-12 rounded-2xl border-2 border-ink sticker-shadow object-cover shrink-0 select-none"
              />
              <div className="leading-tight">
                <div className="flex items-center gap-1.5">
                  <h3 id="pwa-install-title" className="font-fraunces font-bold text-base sm:text-lg text-ink">
                    Save to Home Screen
                  </h3>
                  <span className="text-accent text-sm" aria-hidden="true">✦</span>
                </div>
                <p className="font-sans text-xs text-ink/70 mt-0.5">
                  Keep your saved reels one tap away.
                </p>
              </div>
            </div>

            {/* Platform-Specific Content */}
            {isIos ? (
              <div className="bg-[#FFF4E8] border border-ink/15 rounded-2xl p-3.5 text-xs font-sans space-y-2 text-ink/85">
                <p className="font-medium text-ink">
                  To install Relore on your iPhone:
                </p>
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-white border border-ink/30 text-[11px] font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span>
                    Tap the <strong className="text-ink">Share</strong> button{' '}
                    <Share className="inline w-3.5 h-3.5 text-[#007AFF] mx-0.5 -mt-0.5" /> in Safari
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-white border border-ink/30 text-[11px] font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span>
                    Scroll down and tap <strong className="text-ink">&apos;Add to Home Screen&apos;</strong>{' '}
                    <PlusSquare className="inline w-3.5 h-3.5 text-ink mx-0.5 -mt-0.5" />
                  </span>
                </div>
              </div>
            ) : deferredPrompt ? (
              <p className="font-sans text-xs sm:text-[13px] text-ink/75 leading-relaxed">
                Open your saved reels, recipes, and routines instantly without browser tabs or typing URLs.
              </p>
            ) : (
              <div className="bg-[#FFF4E8] border border-ink/15 rounded-2xl p-3.5 text-xs font-sans space-y-1.5 text-ink/85">
                <p className="font-medium text-ink">
                  To install on this device:
                </p>
                <p>
                  Click your browser menu (⋮) or address bar and select <strong className="text-ink">Install Relore</strong> or <strong className="text-ink">Add to Home screen</strong>.
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center gap-3 pt-1">
              {isIos || !deferredPrompt ? (
                <button
                  onClick={() => dismissPrompt(true)}
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#1E1A17] hover:bg-[#2C2723] text-white font-sans font-bold text-xs sm:text-sm py-3 px-5 rounded-full border-2 border-ink sticker-shadow active-press transition-all cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-accent" />
                  <span>Got it, thank you!</span>
                </button>
              ) : (
                <button
                  onClick={handleInstallClick}
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-[#1E1A17] hover:bg-[#2C2723] text-white font-sans font-bold text-xs sm:text-sm py-3 px-5 rounded-full border-2 border-ink sticker-shadow active-press transition-all cursor-pointer"
                >
                  <span>Install Relore</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}

              {deferredPrompt && (
                <button
                  onClick={() => dismissPrompt(true)}
                  className="font-sans font-medium text-xs sm:text-sm text-ink/65 hover:text-ink px-2 py-2 transition-colors cursor-pointer"
                >
                  Maybe later
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
