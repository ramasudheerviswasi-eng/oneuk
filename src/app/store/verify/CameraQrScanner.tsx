"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Html5Qrcode } from "html5-qrcode";
import {
  Camera,
  Keyboard,
  AlertCircle,
  Loader2,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";

interface CameraQrScannerProps {
  onCodeScanned?: (code: string) => void;
  defaultMode?: "camera" | "manual";
}

export function CameraQrScanner({
  onCodeScanned,
  defaultMode = "camera",
}: CameraQrScannerProps) {
  const router = useRouter();
  const [mode, setMode] = useState<"camera" | "manual">(defaultMode);
  const [manualCode, setManualCode] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [scannerError, setScannerError] = useState<string | null>(null);
  const [scannedSuccessCode, setScannedSuccessCode] = useState<string | null>(null);
  const html5QrCodeRef = useRef<Html5Qrcode | null>(null);
  const isStartedRef = useRef(false);

  // Extract clean 4-6 digit pickup code from scanned text or full URL
  function extractPickupCode(rawText: string): string | null {
    if (!rawText) return null;
    const clean = rawText.trim();

    // 1. Direct 4-6 digit code (e.g. 4821 or #4821)
    const directMatch = clean.replace("#", "").match(/^\d{4,6}$/);
    if (directMatch) return directMatch[0];

    // 2. Full URL containing ?code=XXXX
    try {
      if (clean.includes("code=")) {
        const urlMatch = clean.match(/[?&]code=([0-9A-Za-z]+)/);
        if (urlMatch && urlMatch[1]) {
          return urlMatch[1].replace("#", "");
        }
      }
    } catch {
      // Fallback
    }

    return null;
  }

  function handleCodeFound(code: string) {
    if (scannedSuccessCode) return;
    setScannedSuccessCode(code);

    // Haptic feedback if supported
    try {
      if (typeof navigator !== "undefined" && navigator.vibrate) {
        navigator.vibrate(120);
      }
    } catch {
      // ignore
    }

    stopCameraScanner();

    if (onCodeScanned) {
      onCodeScanned(code);
    } else {
      router.push(`/store/verify?code=${code}`);
    }
  }

  async function startCameraScanner() {
    setScannerError(null);
    setIsScanning(true);

    try {
      const elementId = "html5-qr-reader";
      const container = document.getElementById(elementId);
      if (!container) return;

      if (!html5QrCodeRef.current) {
        html5QrCodeRef.current = new Html5Qrcode(elementId);
      }

      const qrCode = html5QrCodeRef.current;

      const config = {
        fps: 15,
        qrbox: { width: 220, height: 220 },
        aspectRatio: 1.0,
      };

      await qrCode.start(
        { facingMode: "environment" },
        config,
        (decodedText: string) => {
          const code = extractPickupCode(decodedText);
          if (code) {
            handleCodeFound(code);
          }
        },
        () => {
          // Frame scan error, ignore individual frames
        }
      );

      isStartedRef.current = true;
      setIsScanning(false);
    } catch (err: unknown) {
      console.warn("Camera start failure:", err);
      const errMsg =
        err instanceof Error
          ? err.message
          : "Camera permission denied or camera not found.";
      setScannerError(errMsg);
      setIsScanning(false);
      isStartedRef.current = false;
    }
  }

  function stopCameraScanner() {
    if (html5QrCodeRef.current && isStartedRef.current) {
      html5QrCodeRef.current
        .stop()
        .then(() => {
          isStartedRef.current = false;
        })
        .catch((err) => {
          console.warn("Scanner stop error:", err);
          isStartedRef.current = false;
        });
    }
  }

  useEffect(() => {
    if (mode === "camera") {
      startCameraScanner();
    } else {
      stopCameraScanner();
    }

    return () => {
      stopCameraScanner();
    };
  }, [mode]);

  function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    const clean = manualCode.trim().replace("#", "");
    if (!clean) return;
    handleCodeFound(clean);
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs space-y-4">
      {/* Mode Switcher Tabs */}
      <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl gap-1">
        <button
          type="button"
          onClick={() => {
            setScannerError(null);
            setMode("camera");
          }}
          className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            mode === "camera"
              ? "bg-white text-[#0B8E3B] shadow-2xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Camera className="w-4 h-4" />
          <span>Camera Scan</span>
        </button>

        <button
          type="button"
          onClick={() => {
            stopCameraScanner();
            setMode("manual");
          }}
          className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            mode === "manual"
              ? "bg-white text-[#0B8E3B] shadow-2xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Keyboard className="w-4 h-4" />
          <span>Type Code</span>
        </button>
      </div>

      {/* Mode 1: Live Camera QR Scanner */}
      {mode === "camera" && (
        <div className="space-y-3">
          <div className="relative rounded-2xl overflow-hidden bg-slate-950 aspect-square max-w-[280px] mx-auto border-2 border-emerald-500/40 shadow-inner flex items-center justify-center">
            {/* HTML5 QR container */}
            <div id="html5-qr-reader" className="w-full h-full" />

            {/* Scanning Target Overlay */}
            {!scannerError && (
              <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
                <div className="w-48 h-48 border-2 border-dashed border-emerald-400/80 rounded-2xl relative animate-pulse">
                  <div className="absolute top-0 left-0 w-4 h-4 border-t-4 border-l-4 border-[#0B8E3B] rounded-tl" />
                  <div className="absolute top-0 right-0 w-4 h-4 border-t-4 border-r-4 border-[#0B8E3B] rounded-tr" />
                  <div className="absolute bottom-0 left-0 w-4 h-4 border-b-4 border-l-4 border-[#0B8E3B] rounded-bl" />
                  <div className="absolute bottom-0 right-0 w-4 h-4 border-b-4 border-r-4 border-[#0B8E3B] rounded-br" />
                </div>
                <p className="text-[11px] font-semibold text-white/80 bg-black/50 px-2.5 py-1 rounded-full mt-3 backdrop-blur-xs">
                  Point camera at customer's QR pass
                </p>
              </div>
            )}

            {/* Error or Permission fallback */}
            {scannerError && (
              <div className="absolute inset-0 bg-slate-900/90 text-white p-4 flex flex-col items-center justify-center text-center space-y-2">
                <AlertCircle className="w-8 h-8 text-amber-400" />
                <p className="text-xs font-semibold">Camera Access Required</p>
                <p className="text-[11px] text-slate-300 max-w-[220px]">
                  Allow camera permissions or switch to manual 4-digit code typing.
                </p>
                <div className="flex gap-2 pt-1">
                  <button
                    onClick={startCameraScanner}
                    className="px-3 py-1.5 rounded-lg bg-[#0B8E3B] text-white text-[11px] font-bold flex items-center gap-1 active:scale-95 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Retry Camera
                  </button>
                  <button
                    onClick={() => setMode("manual")}
                    className="px-3 py-1.5 rounded-lg bg-white/20 text-white text-[11px] font-bold active:scale-95 cursor-pointer"
                  >
                    Type Code
                  </button>
                </div>
              </div>
            )}
          </div>

          {scannedSuccessCode && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-center gap-2 text-emerald-800 text-xs font-bold animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-[#0B8E3B]" />
              <span>Scanned Code: #{scannedSuccessCode}! Opening order...</span>
            </div>
          )}
        </div>
      )}

      {/* Mode 2: Manual 4-Digit Code Entry */}
      {mode === "manual" && (
        <form onSubmit={handleManualSubmit} className="space-y-3 pt-1">
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl font-bold text-slate-400">
              #
            </span>
            <input
              type="text"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              maxLength={6}
              autoFocus
              placeholder="4821"
              className="w-full text-center font-mono text-3xl font-black text-slate-900 tracking-widest py-3 px-8 rounded-2xl border-2 border-slate-200 focus:border-[#0B8E3B] focus:ring-4 focus:ring-[#0B8E3B]/10 outline-none transition-all placeholder:text-slate-300"
            />
          </div>

          <button
            type="submit"
            disabled={!manualCode.trim()}
            className="w-full py-3 px-4 bg-[#0B8E3B] hover:bg-[#087531] disabled:opacity-40 text-white rounded-xl text-xs font-extrabold shadow-2xs active:scale-98 transition-all cursor-pointer flex items-center justify-center gap-1.5"
          >
            <span>Verify Pickup Code</span>
          </button>
        </form>
      )}
    </div>
  );
}
