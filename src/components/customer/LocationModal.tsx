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

  // Sync postcodeInput whenever modal is opened or location updates
  useEffect(() => {
    if (isOpen) {
      setPostcodeInput(location?.postcode || "");
      setErrorMsg(null);
    }
  }, [isOpen, location?.postcode]);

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
      setErrorMsg("GPS unavailable. Enter your UK postcode below.");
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
      setErrorMsg("Postcode or area not found. Please try again (e.g. SW1A 1AA or SW1A).");
    }
  }

  const radiusOptions = [1, 2, 3, 5, 10];

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex items-end sm:items-center justify-center p-0 sm:p-4">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity animate-in fade-in duration-200 cursor-pointer"
        aria-hidden="true"
      />

      {/* Modal Dialog */}
      <div className="relative z-10 bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4 animate-in slide-in-from-bottom sm:zoom-in-95 duration-200 select-none">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-[#0B8E3B] flex items-center justify-center border border-emerald-100/80 -translate-y-[0.5px]">
              <MapPin className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-slate-900 leading-tight">
              Location & Radius
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {errorMsg && (
          <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-2 text-xs text-rose-700">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Current Location GPS Button */}
        <button
          onClick={handleGpsClick}
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 font-bold text-xs transition-all active:scale-98 cursor-pointer disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#0B8E3B]" />
          ) : (
            <Navigation className="w-4 h-4 text-[#0B8E3B]" />
          )}
          <span>Use current location</span>
        </button>

        {/* Subtractive divider: quiet lowercase 'or' */}
        <div className="relative flex items-center justify-center py-1">
          <div className="border-t border-slate-200 w-full" />
          <span className="bg-white px-2.5 text-xs text-slate-400 absolute">
            or
          </span>
        </div>

        {/* Postcode Input (Zero all-caps labels) */}
        <form onSubmit={handlePostcodeSubmit} className="flex gap-2">
          <input
            type="text"
            value={postcodeInput}
            onChange={(e) => setPostcodeInput(e.target.value)}
            placeholder="Enter UK postcode (e.g. SW1A 1AA)"
            className="flex-1 h-10 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono uppercase font-bold text-slate-900 placeholder:text-slate-400 placeholder:normal-case placeholder:font-sans placeholder:font-normal focus:outline-none focus:border-[#0B8E3B] focus:bg-white transition-all"
          />
          <button
            type="submit"
            disabled={loading || !postcodeInput.trim()}
            className="h-10 px-4 rounded-xl bg-[#0B8E3B] hover:bg-[#087531] text-white text-xs font-bold transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-1 cursor-pointer flex-shrink-0"
          >
            {loading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Check className="w-3.5 h-3.5" />
            )}
            <span>Set</span>
          </button>
        </form>

        {/* Radius Selector: Clean label, zero shouty caps, zero duplicate '3 miles' echo */}
        <div className="pt-2 border-t border-slate-100 space-y-2">
          <span className="text-xs font-bold text-slate-700 block">
            Search radius
          </span>
          <div className="grid grid-cols-5 gap-1.5">
            {radiusOptions.map((miles) => (
              <button
                key={miles}
                type="button"
                onClick={() => setRadiusMiles(miles)}
                className={`h-9 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer ${
                  radiusMiles === miles
                    ? "bg-[#0B8E3B] text-white shadow-2xs"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {miles} mi
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
