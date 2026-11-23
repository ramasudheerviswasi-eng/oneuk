"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Download, X, Share } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

declare global {
  interface Window {
    deferredPrompt?: BeforeInstallPromptEvent | null;
  }
}

export function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    // 1. Register Service Worker cleanly in the client
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => {
          console.log("[OneUK PWA] Service worker active:", reg.scope);
        })
        .catch((err) => {
          console.warn("[OneUK PWA] Service worker registration notice:", err);
        });
    }

    // 2. Check standalone mode (already installed on Home Screen)
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;

    if (isStandalone) {
      return;
    }

    // 3. 7-Day Dismissal Cooldown Guard
    const shouldShow = () => {
      const dismissedTime = localStorage.getItem("oneuk_pwa_dismissed");
      if (!dismissedTime) return true;
      const sevenDays = 7 * 24 * 60 * 60 * 1000;
      return Date.now() - parseInt(dismissedTime, 10) > sevenDays;
    };

    if (!shouldShow()) {
      return;
    }

    // 4. iOS / iPadOS Safari Detection
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOSDevice =
      /iphone|ipad|ipod/.test(userAgent) ||
      (navigator.maxTouchPoints > 1 && /macintosh|mac os x/i.test(userAgent));

    if (isIOSDevice) {
      setIsIOS(true);
      setShowPrompt(true);
      return;
    }

    // 5. Chromium / Android prompt capture & listeners
    if (window.deferredPrompt) {
      setDeferredPrompt(window.deferredPrompt);
      setShowPrompt(true);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      const promptEvent = e as BeforeInstallPromptEvent;
      window.deferredPrompt = promptEvent;
      setDeferredPrompt(promptEvent);
      setShowPrompt(true);
    };

    const handleGlobalPromptAvailable = (e: Event) => {
      const customEvt = e as CustomEvent<BeforeInstallPromptEvent>;
      const promptEvent = customEvt.detail || window.deferredPrompt;
      if (promptEvent) {
        setDeferredPrompt(promptEvent);
        setShowPrompt(true);
      }
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      window.deferredPrompt = null;
      setShowPrompt(false);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("pwa-prompt-available", handleGlobalPromptAvailable);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("pwa-prompt-available", handleGlobalPromptAvailable);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    const promptEvent = deferredPrompt || window.deferredPrompt;
    if (!promptEvent) return;

    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;

    if (outcome === "accepted") {
      setDeferredPrompt(null);
      window.deferredPrompt = null;
      setShowPrompt(false);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem("oneuk_pwa_dismissed", Date.now().toString());
  };

  if (!showPrompt) return null;

  return (
    <aside
      aria-label="Install OneUK App"
      className="fixed bottom-20 right-3 left-3 sm:left-auto sm:right-6 sm:bottom-6 sm:w-[310px] bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-slate-200/90 p-3.5 z-50 flex flex-col gap-3 animate-in fade-in slide-in-from-bottom-4 duration-300 select-none"
    >
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#073B2E] p-1 flex items-center justify-center shrink-0 shadow-xs border border-emerald-800/30">
            <Image
              src="/brand/infinity-leaf-mark.png?v=8"
              alt="OneUK Logo"
              width={34}
              height={34}
              className="object-contain"
              priority
            />
          </div>
          <div className="min-w-0">
            <h3 className="font-extrabold text-xs text-slate-900 leading-tight flex items-center gap-1.5">
              <span>OneUK App</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            </h3>
            <p className="text-[11px] text-slate-500 leading-tight truncate mt-0.5">
              Hyperlocal Grocery & Pickup
            </p>
          </div>
        </div>

        <button
          onClick={handleDismiss}
          className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors shrink-0 cursor-pointer"
          aria-label="Dismiss app install banner"
        >
          <X size={15} />
        </button>
      </div>

      {isIOS ? (
        <div className="bg-emerald-50/90 border border-emerald-200/80 text-emerald-950 text-[11px] p-2.5 rounded-xl flex flex-col gap-1 leading-snug">
          <p className="font-bold flex items-center gap-1.5 text-[#073B2E]">
            <Share size={12} className="text-[#073B2E] shrink-0" />
            <span>Install on iOS:</span>
          </p>
          <p className="text-emerald-900 text-[10.5px]">
            Tap <strong className="font-semibold text-emerald-950">Share</strong>, then select{" "}
            <strong className="font-bold text-[#073B2E]">Add to Home Screen</strong>.
          </p>
        </div>
      ) : (
        <button
          onClick={handleInstallClick}
          className="w-full bg-[#073B2E] hover:bg-[#052e24] active:scale-[0.98] text-white font-bold text-xs py-2 px-3 rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Download size={14} className="text-emerald-400" />
          <span>Install OneUK</span>
        </button>
      )}
    </aside>
  );
}
