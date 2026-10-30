"use client";

import React, { useEffect } from "react";
import { X, MapPin, Phone, Navigation, Share2, ShieldCheck, Store, Clock } from "lucide-react";

export interface StoreInfoModalData {
  id: string;
  name: string;
  address: string;
  logoUrl?: string | null;
  distanceMiles?: number;
  phone?: string;
}

interface StoreInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  store: StoreInfoModalData | null;
}

export function StoreInfoModal({ isOpen, onClose, store }: StoreInfoModalProps) {
  // Handle ESC key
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

  if (!isOpen || !store) return null;

  const handleDirections = () => {
    const query = encodeURIComponent(`${store.name}, ${store.address}`);
    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, "_blank");
  };

  const handleCall = () => {
    if (store.phone) {
      window.location.href = `tel:${store.phone.replace(/\s+/g, "")}`;
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: store.name,
      text: `Check out ${store.name} on OneUK - local groceries & better prices!`,
      url: window.location.href,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {
        // User cancelled share
      }
    } else {
      navigator.clipboard.writeText(`${store.name} - ${store.address}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200 cursor-pointer"
        aria-hidden="true"
      />

      {/* Modal / Sheet Container (Compact & Auto-fitting, not bloated full-screen) */}
      <div className="relative z-10 w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden animate-in slide-in-from-bottom sm:zoom-in-95 duration-200">
        {/* Mobile Drag Indicator */}
        <div className="w-9 h-1 bg-slate-300 rounded-full mx-auto mt-2 mb-1 sm:hidden flex-shrink-0" />

        {/* Hero Storefront Banner (British Forest Green #073B2E & Gold) */}
        <div className="relative bg-[#073B2E] text-white p-3.5 sm:p-4 flex-shrink-0">
          <button
            onClick={onClose}
            className="absolute right-3 top-3 w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer active:scale-95 z-10"
            aria-label="Close"
          >
            <X className="w-3.5 h-3.5" />
          </button>

          <div className="flex items-start gap-3 pr-8">
            {store.logoUrl ? (
              <div className="w-11 h-11 rounded-xl bg-white p-0.5 border border-[#C5A059]/40 shadow-xs overflow-hidden flex-shrink-0">
                <img
                  src={store.logoUrl}
                  alt={store.name}
                  className="w-full h-full object-cover rounded-lg"
                />
              </div>
            ) : (
              <div className="w-11 h-11 rounded-xl bg-white/10 border border-[#C5A059]/40 flex items-center justify-center text-[#C5A059] shadow-xs flex-shrink-0">
                <Store className="w-5 h-5" />
              </div>
            )}

            <div className="min-w-0 flex-1">
              <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-full bg-[#C5A059]/20 text-[#E8D3A2] text-[9.5px] font-bold tracking-wide uppercase border border-[#C5A059]/30 mb-0.5">
                <ShieldCheck className="w-3 h-3" />
                Verified Local Partner
              </span>
              <h2 className="text-sm sm:text-base font-bold text-white leading-snug break-words">
                {store.name}
              </h2>
              {typeof store.distanceMiles === "number" && (
                <p className="text-[11px] text-white/80 mt-0.5 font-medium flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-[#C5A059] flex-shrink-0" />
                  <span>{store.distanceMiles.toFixed(1)} miles from your location</span>
                </p>
              )}
            </div>
          </div>

          {/* Quick Action Pills: Call, Directions, Share */}
          <div className="grid grid-cols-3 gap-2 mt-3.5">
            <button
              type="button"
              onClick={handleCall}
              disabled={!store.phone}
              className="flex flex-col items-center justify-center gap-0.5 py-1.5 px-2 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 transition-all text-white cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <Phone className="w-3.5 h-3.5 text-[#C5A059]" />
              <span className="text-[10.5px] font-bold">Call</span>
            </button>

            <button
              type="button"
              onClick={handleDirections}
              className="flex flex-col items-center justify-center gap-0.5 py-1.5 px-2 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 transition-all text-white cursor-pointer"
            >
              <Navigation className="w-3.5 h-3.5 text-[#C5A059]" />
              <span className="text-[10.5px] font-bold">Directions</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="flex flex-col items-center justify-center gap-0.5 py-1.5 px-2 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 transition-all text-white cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-[#C5A059]" />
              <span className="text-[10.5px] font-bold">Share</span>
            </button>
          </div>
        </div>

        {/* Details Body */}
        <div className="bg-white p-3.5 sm:p-4 space-y-3 text-xs">
          {/* Physical Location Card */}
          <div className="p-3 rounded-xl bg-[#F9FAF7] border border-slate-200/80 space-y-1">
            <span className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">
              Storefront Address
            </span>
            <p className="text-slate-900 font-bold text-xs sm:text-sm leading-snug break-words">
              {store.address}
            </p>
            <p className="text-slate-500 text-[10.5px]">
              OneUK click & collect pickup counter.
            </p>
          </div>

          {/* Quick Partner Trust Badge */}
          <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200/60 flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-[#073B2E] flex-shrink-0" />
            <p className="text-[10.5px] text-[#073B2E] font-medium leading-tight">
              Confirmed directly with store staff for fast pickup.
            </p>
          </div>
        </div>

        {/* Bottom Close Button */}
        <div className="p-3 pt-1 border-t border-slate-100 bg-white">
          <button
            type="button"
            onClick={onClose}
            className="w-full h-9 rounded-xl bg-[#073B2E] hover:bg-[#052C22] text-white font-bold text-xs transition-all active:scale-98 shadow-2xs cursor-pointer flex items-center justify-center"
          >
            <span>Back to Shopping</span>
          </button>
        </div>
      </div>
    </div>
  );
}
