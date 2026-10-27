"use client";

import React, { useState, useEffect } from "react";
import { useLocation } from "@/context/LocationContext";
import { MapPin, Navigation, X, Check, Loader2, AlertCircle } from "lucide-react";

interface LocationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LocationModal({ isOpen, onClose }: LocationModalProps) {
  const {
    location,
    radiusMiles,
    setRadiusMiles,
    requestGpsLocation,
    setManualPostcode,
  } = useLocation();

  const [postcodeInput, setPostcodeInput] = useState(location?.postcode || "");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  async function handleGpsClick() {
    setLoading(true);
    setErrorMsg(null);
    const success = await requestGpsLocation();
    setLoading(false);
    if (success) {
      onClose();
    } else {
      setErrorMsg("GPS access was denied or unavailable. Enter a UK postcode below.");
    }
  }

  async function handlePostcodeSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!postcodeInput.trim()) return;

    setLoading(true);
    setErrorMsg(null);
    const success = await setManualPostcode(postcodeInput);
    setLoading(false);

    if (success) {
      onClose();
    } else {
      setErrorMsg("Could not find that UK postcode. Please check and try again.");
    }
  }

  const radiusOptions = [1, 2, 3, 5, 10];

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex items-end sm:items-center justify-center p-0 sm:p-4">
      {/* Clickable Backdrop Overlay */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity animate-in fade-in duration-200 cursor-pointer"
        aria-hidden="true"
      />

      {/* Modal Dialog Content */}
      <div className="relative z-10 bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl p-6 shadow-2xl space-y-5 animate-in slide-in-from-bottom sm:zoom-in-95 duration-200">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <MapPin className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Your Location & Radius</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-700">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Option 1: Native Device GPS */}
        <button
          onClick={handleGpsClick}
          disabled={loading}
          className="w-full flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold text-xs transition-colors border border-blue-200/80 disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
          ) : (
            <Navigation className="w-4 h-4 text-blue-600" />
          )}
          <span>Use My Current Device GPS</span>
        </button>

        <div className="relative flex items-center justify-center">
          <div className="border-t border-slate-200 w-full" />
          <span className="bg-white px-3 text-[11px] font-medium text-slate-400 uppercase tracking-wider absolute">
            Or Enter Postcode
          </span>
        </div>

        {/* Option 2: UK Postcode Input */}
        <form onSubmit={handlePostcodeSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              UK Postcode
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={postcodeInput}
                onChange={(e) => setPostcodeInput(e.target.value)}
                placeholder="e.g. SW1A 1AA or W1D 4DZ"
                className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs uppercase font-mono text-slate-900 focus:outline-none focus:border-blue-600 shadow-2xs"
              />
              <button
                type="submit"
                disabled={loading || !postcodeInput.trim()}
                className="px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-500 disabled:opacity-50 transition-colors flex items-center gap-1"
              >
                {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                Set
              </button>
            </div>
          </div>
        </form>

        {/* Radius Selector */}
        <div className="border-t border-slate-100 pt-3">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
            Discovery Radius: <span className="text-blue-600 font-bold">{radiusMiles} miles</span>
          </label>
          <div className="grid grid-cols-5 gap-1.5">
            {radiusOptions.map((miles) => (
              <button
                key={miles}
                type="button"
                onClick={() => setRadiusMiles(miles)}
                className={`py-2 rounded-xl text-xs font-semibold transition-colors ${
                  radiusMiles === miles
                    ? "bg-blue-600 text-white shadow-xs"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {miles} mi
              </button>
            ))}
          </div>
        </div>

        {location && (
          <div className="bg-slate-50 rounded-xl p-3 text-[11px] text-slate-600 space-y-0.5">
            <span className="font-semibold text-slate-700">Active Location:</span>
            <p className="truncate text-slate-900 font-medium">{location.label}</p>
          </div>
        )}
      </div>
    </div>
  );
}
