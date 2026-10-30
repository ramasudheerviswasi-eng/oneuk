"use client";

import React, { useState, useEffect } from "react";
import { useLocation } from "@/context/LocationContext";
import { isUkPostcodePattern, formatUkPostcode } from "@/lib/geo";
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

  const hasInput = postcodeInput.trim().length > 0;
  const isValidFormat = isUkPostcodePattern(postcodeInput);
  const isInputInvalid = hasInput && !isValidFormat;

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
    const formatted = formatUkPostcode(postcodeInput);
    if (!formatted || !isUkPostcodePattern(formatted)) {
      setErrorMsg("Please enter a valid UK postcode (e.g. SW1A 1AA or M1).");
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    const success = await setManualPostcode(formatted);
    setLoading(false);

    if (success) {
      onClose();
    } else {
      setErrorMsg("Postcode not found in the UK registry. Please check and try again.");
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
      <div className="relative z-10 bg-white w-full sm:max-w-md rounded-t-xl sm:rounded-xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom sm:zoom-in-95 duration-200 select-none">
        {/* Top Heading Area: Forest Green (#073B2E) - Sleek compact single line */}
        <div className="bg-[#073B2E] px-3.5 py-2.5 sm:px-4 sm:py-2.5 flex items-center justify-between text-white flex-shrink-0">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#C5A059] flex-shrink-0 -translate-y-[0.5px]" />
            <h3 className="text-xs sm:text-sm font-bold text-white truncate leading-none">
              Location & Radius
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer active:scale-95"
            aria-label="Close"
          >
            <X className="w-3.5 h-3.5 text-white" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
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
              <Loader2 className="w-4 h-4 animate-spin text-[#073B2E]" />
            ) : (
              <Navigation className="w-4 h-4 text-[#073B2E]" />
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

          {/* Postcode Input with UK format masking */}
          <div className="space-y-1.5">
            <form onSubmit={handlePostcodeSubmit} className="flex gap-2">
              <input
                type="text"
                value={postcodeInput}
                maxLength={8}
                onChange={(e) => {
                  const clean = e.target.value.toUpperCase().replace(/[^A-Z0-9 ]/g, "").slice(0, 8);
                  setPostcodeInput(clean);
                  if (errorMsg) setErrorMsg(null);
                }}
                onBlur={() => {
                  if (postcodeInput.trim()) {
                    setPostcodeInput(formatUkPostcode(postcodeInput));
                  }
                }}
                placeholder="e.g. SW1A 1AA or M1"
                className={`flex-1 h-10 px-3.5 rounded-xl border text-xs font-mono uppercase font-bold text-slate-900 placeholder:text-slate-400 placeholder:normal-case placeholder:font-sans placeholder:font-normal focus:outline-none transition-all ${
                  isInputInvalid
                    ? "border-amber-400 bg-amber-50/20 focus:border-amber-500"
                    : "border-slate-200 bg-slate-50 focus:border-[#073B2E] focus:bg-white"
                }`}
              />
              <button
                type="submit"
                disabled={loading || !isValidFormat}
                className="h-10 px-4 rounded-xl bg-[#073B2E] hover:bg-[#052C22] text-white text-xs font-bold transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1 cursor-pointer flex-shrink-0"
              >
                {loading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Check className="w-3.5 h-3.5" />
                )}
                <span>Set</span>
              </button>
            </form>

            {isInputInvalid && (
              <p className="text-[11px] text-amber-700 font-medium pl-1 animate-in fade-in duration-150">
                UK postcode format required (e.g. SW1A 1AA, EC1A 1BB, or outcode like M1).
              </p>
            )}

            {/* Quick Pilot Postcodes */}
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-[11px]">
              <span className="text-slate-400 font-medium">Quick:</span>
              <button
                type="button"
                onClick={() => {
                  setPostcodeInput("SW1A 1AA");
                  setErrorMsg(null);
                }}
                className="px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-[#E8F5E9] hover:text-[#073B2E] text-slate-700 font-bold transition-all active:scale-95 cursor-pointer"
              >
                SW1A 1AA (London)
              </button>
              <button
                type="button"
                onClick={() => {
                  setPostcodeInput("M1 1AE");
                  setErrorMsg(null);
                }}
                className="px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-[#E8F5E9] hover:text-[#073B2E] text-slate-700 font-bold transition-all active:scale-95 cursor-pointer"
              >
                M1 1AE (Manchester)
              </button>
            </div>
          </div>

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
                      ? "bg-[#073B2E] text-white shadow-2xs"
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
    </div>
  );
}
