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
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200 cursor-pointer"
        aria-hidden="true"
      />

      <div className="fixed inset-x-0 bottom-0 sm:inset-y-0 sm:left-auto sm:right-0 max-w-full flex flex-col justify-end sm:justify-start">
        <div className="w-full sm:w-screen sm:max-w-md bg-white shadow-2xl flex flex-col rounded-t-3xl sm:rounded-none max-h-[85vh] sm:max-h-full overflow-hidden animate-in slide-in-from-bottom sm:slide-in-from-right duration-250">
          {/* Mobile Drag Indicator */}
          <div className="w-10 h-1 bg-slate-200 rounded-full mx-auto mt-2.5 mb-1 sm:hidden flex-shrink-0" />

          {/* Hero Storefront Banner (British Forest Green & Gold) */}
          <div className="relative bg-gradient-to-br from-[#063226] to-[#0A4D3C] text-white p-5 sm:p-6 pb-6 flex-shrink-0">
            <button
              onClick={onClose}
              className="absolute right-4 top-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-start gap-3.5">
              {store.logoUrl ? (
                <div className="w-14 h-14 rounded-2xl bg-white p-1 border-2 border-[#C5A059]/40 shadow-md overflow-hidden flex-shrink-0">
                  <img
                    src={store.logoUrl}
                    alt={store.name}
                    className="w-full h-full object-cover rounded-xl"
                  />
                </div>
              ) : (
                <div className="w-14 h-14 rounded-2xl bg-white/10 border-2 border-[#C5A059]/40 flex items-center justify-center text-[#C5A059] shadow-md flex-shrink-0">
                  <Store className="w-7 h-7" />
                </div>
              )}

              <div className="min-w-0 flex-1 pr-6">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#C5A059]/20 text-[#E8D3A2] text-[10px] font-bold tracking-wide uppercase border border-[#C5A059]/30 mb-1">
                  <ShieldCheck className="w-3 h-3" />
                  Verified Local Partner
                </span>
                <h2 className="text-lg sm:text-xl font-black text-white leading-tight truncate">
                  {store.name}
                </h2>
                {typeof store.distanceMiles === "number" && (
                  <p className="text-xs text-white/80 mt-0.5 font-medium flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>{store.distanceMiles.toFixed(1)} miles from your location</span>
                  </p>
                )}
              </div>
            </div>

            {/* Quick Action Pills (Screen 7 Reference: Call, Directions, Share) */}
            <div className="grid grid-cols-3 gap-2 mt-5">
              <button
                type="button"
                onClick={handleCall}
                disabled={!store.phone}
                className="flex flex-col items-center justify-center gap-1 py-2 px-2 rounded-xl bg-white/15 hover:bg-white/25 active:scale-95 transition-all text-white cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Phone className="w-4 h-4 text-[#C5A059]" />
                <span className="text-[11px] font-bold">Call</span>
              </button>

              <button
                type="button"
                onClick={handleDirections}
                className="flex flex-col items-center justify-center gap-1 py-2 px-2 rounded-xl bg-white/15 hover:bg-white/25 active:scale-95 transition-all text-white cursor-pointer"
              >
                <Navigation className="w-4 h-4 text-[#C5A059]" />
                <span className="text-[11px] font-bold">Directions</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="flex flex-col items-center justify-center gap-1 py-2 px-2 rounded-xl bg-white/15 hover:bg-white/25 active:scale-95 transition-all text-white cursor-pointer"
              >
                <Share2 className="w-4 h-4 text-[#C5A059]" />
                <span className="text-[11px] font-bold">Share</span>
              </button>
            </div>
          </div>

          {/* Details Body */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
            {/* Physical Location Card */}
            <div className="p-4 rounded-2xl bg-[#F9FAF7] border border-slate-200/80 space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Storefront Address
              </span>
              <p className="text-slate-900 font-bold text-sm leading-snug">
                {store.address}
              </p>
              <p className="text-slate-500 text-[11px]">
                Click & collect pickup location. Your order will be prepared ready for collection here.
              </p>
            </div>

            {/* About the Shop */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 space-y-1.5 shadow-2xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                About this Shop
              </span>
              <p className="text-slate-700 leading-relaxed text-xs">
                Your trusted local independent grocer offering fresh daily produce, dairy, bakery, and pantry essentials. Supporting {store.name} directly strengthens your local high street.
              </p>
            </div>

            {/* Service Type Note */}
            <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/60 flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-[#073B2E] flex-shrink-0" />
              <p className="text-[11px] text-[#073B2E] font-medium leading-tight">
                Orders placed on OneUK are confirmed directly with store staff for fast collection.
              </p>
            </div>
          </div>

          {/* Sticky Bottom Close / Action */}
          <div className="p-4 border-t border-slate-100 bg-white">
            <button
              type="button"
              onClick={onClose}
              className="w-full h-11 rounded-xl bg-[#073B2E] hover:bg-[#052C22] text-white font-bold text-xs transition-all active:scale-98 shadow-xs cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Back to Shopping</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
