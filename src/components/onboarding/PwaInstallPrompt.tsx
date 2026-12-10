/**
 * @module src/components/onboarding/PwaInstallPrompt.tsx
 * @description Lightweight floating PWA install pop-up that registers /sw.js and triggers native
 * Chromium install prompts (with clean browser fallback instructions) without altering page layout.
 */
"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Download, Smartphone, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

const PWA_DISMISSED_KEY = "siksha_pwa_prompt_dismissed_v1";
const DISMISS_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export default function PwaInstallPrompt() {
  const pathname = usePathname() || "/";
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const [showManualHint, setShowManualHint] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [installing, setInstalling] = useState(false);

  const isSuppressedRoute =
    pathname.startsWith("/learn/") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/register");

  useEffect(() => {
    if (typeof window === "undefined") return;

    const isStandalone =
      window.matchMedia?.("(display-mode: standalone)").matches ||
      (window.navigator as { standalone?: boolean }).standalone === true;
    if (isStandalone) return;

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }

    const ua = window.navigator.userAgent || "";
    const iosDevice = /iPad|iPhone|iPod/.test(ua) && !(window as { MSStream?: unknown }).MSStream;
    setIsIos(iosDevice);

    let recentlyDismissed = false;
    let cookieDecided = false;
    try {
      cookieDecided = Boolean(localStorage.getItem("siksha_cookie_consent_v1"));
      const raw = localStorage.getItem(PWA_DISMISSED_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { dismissedAt?: number };
        if (parsed.dismissedAt && Date.now() - parsed.dismissedAt < DISMISS_TTL_MS) {
          recentlyDismissed = true;
        }
      }
    } catch {
      // Ignore storage access restrictions
    }

    const tryShow = () => {
      if (!recentlyDismissed && cookieDecided) {
        setVisible(true);
      }
    };

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      tryShow();
    };

    const onCookieDecided = () => {
      cookieDecided = true;
      window.setTimeout(tryShow, 800);
    };

    const onInstalled = () => {
      setDeferredPrompt(null);
      setVisible(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    window.addEventListener("siksha_cookie_decided", onCookieDecided);

    const timer = window.setTimeout(tryShow, 1800);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
      window.removeEventListener("siksha_cookie_decided", onCookieDecided);
    };
  }, []);

  const handleDismiss = () => {
    try {
      localStorage.setItem(
        PWA_DISMISSED_KEY,
        JSON.stringify({ dismissedAt: Date.now() })
      );
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
  };

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      setInstalling(true);
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === "accepted") {
          setVisible(false);
        }
      } catch {
        setShowManualHint(true);
      } finally {
        setDeferredPrompt(null);
        setInstalling(false);
      }
      return;
    }

    setShowManualHint((prev) => !prev);
  };

  if (!visible || isSuppressedRoute) return null;

  return (
    <aside
      role="dialog"
      aria-label="Download SikshaLive App"
      className="fixed bottom-4 left-4 right-[76px] sm:right-auto sm:left-6 sm:max-w-[340px] z-30 no-print bg-white text-[#084036] rounded-2xl border border-[#E6E8E0] shadow-[0_20px_50px_-15px_rgba(8,64,54,0.22)] p-4 animate-in fade-in slide-in-from-bottom-4 duration-200"
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#084036] text-[#8EF3B8] flex items-center justify-center shrink-0">
          <Smartphone className="w-5 h-5" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="inline-block text-[10px] font-semibold uppercase tracking-wider text-[#147A65]">
                SikshaLive App (PWA)
              </span>
              <h3 className="text-xs sm:text-sm font-headline font-semibold text-[#084036] leading-snug">
                Download as a Desktop or Mobile App
              </h3>
            </div>
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Close app download prompt"
              className="text-[#6D7D77] hover:text-[#084036] p-1 rounded-lg transition shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-[11px] text-[#4B5B56] leading-relaxed mt-1">
            Launch live classes, study notes, and certificates directly from your home screen or taskbar.
          </p>

          {showManualHint && (
            <div className="mt-2.5 p-2.5 rounded-xl bg-[#F3F2E7] border border-[#E6E8E0] text-[11px] text-[#084036] leading-relaxed">
              {isIos ? (
                <span>
                  On Safari: tap the <strong>Share</strong> icon in the toolbar and choose{" "}
                  <strong>Add to Home Screen</strong>.
                </span>
              ) : (
                <span>
                  Click the <strong>Install</strong> icon in your browser address bar (or open{" "}
                  <strong>Menu → Cast, save &amp; share → Install page as app</strong>).
                </span>
              )}
            </div>
          )}

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              disabled={installing}
              onClick={handleInstallClick}
              className="btn-forest px-3.5 py-1.5 text-xs gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>
                {installing
                  ? "Installing..."
                  : deferredPrompt
                    ? "Install App"
                    : showManualHint
                      ? "Hide Steps"
                      : "Install PWA"}
              </span>
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              className="px-3 py-1.5 rounded-full text-xs font-medium text-[#4B5B56] hover:text-[#084036] hover:bg-[#F3F2E7] transition"
            >
              Not now
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
