"use client";

import React, { useState, useEffect } from "react";
import { X, User, Phone, MapPin, Check, Save, ArrowLeft } from "lucide-react";
import { useLocation } from "@/context/LocationContext";
import { TermsAndPrivacyModal } from "@/components/common/TermsAndPrivacyModal";

export interface CustomerProfileData {
  name: string;
  phone: string;
  address: string;
  postcode: string;
}

interface CustomerProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved?: (profile: CustomerProfileData) => void;
}

export function CustomerProfileModal({
  isOpen,
  onClose,
  onSaved,
}: CustomerProfileModalProps) {
  const { setManualPostcode } = useLocation();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [postcode, setPostcode] = useState("");
  const [isSavedNotice, setIsSavedNotice] = useState(false);
  const [isTermsOpen, setIsTermsOpen] = useState(false);

  // Load saved profile on open
  useEffect(() => {
    if (typeof window !== "undefined" && isOpen) {
      try {
        const stored = localStorage.getItem("oneuk_customer_profile");
        if (stored) {
          const parsed = JSON.parse(stored);
          setName(parsed.name || "");
          setPhone(parsed.phone || "");
          setAddress(parsed.address || "");
          setPostcode(parsed.postcode || "");
        }
      } catch (e) {
        console.warn("Could not read profile:", e);
      }
    }
  }, [isOpen]);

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

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const profile: CustomerProfileData = {
      name: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
      postcode: postcode.trim().toUpperCase(),
    };

    if (profile.postcode) {
      setManualPostcode(profile.postcode);
    }

    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("oneuk_customer_profile", JSON.stringify(profile));
      } catch (e) {
        console.warn("Could not save profile:", e);
      }
    }

    if (onSaved) {
      onSaved(profile);
    }

    setIsSavedNotice(true);
    setTimeout(() => {
      setIsSavedNotice(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity animate-in fade-in duration-200 cursor-pointer"
        aria-hidden="true"
      />

      <div className="fixed inset-x-0 bottom-0 sm:inset-y-0 sm:left-auto sm:right-0 max-w-full flex flex-col justify-end sm:justify-start">
        <div className="w-full sm:w-screen sm:max-w-md bg-[#073B2E] shadow-2xl flex flex-col rounded-t-xl sm:rounded-none max-h-[92vh] sm:max-h-full overflow-hidden animate-in slide-in-from-bottom sm:slide-in-from-right duration-250">
          
          {/* Top Heading Area: Forest Green (#073B2E) - Sleek compact single line */}
          <div className="px-3.5 py-2.5 sm:px-4 sm:py-2.5 flex items-center justify-between text-white flex-shrink-0 bg-[#073B2E]">
            <div className="flex items-center gap-2">
              <button
                onClick={onClose}
                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer active:scale-95"
                aria-label="Back"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-white" />
              </button>
              <h2 className="text-xs sm:text-sm font-bold text-white truncate leading-none">
                {name || "Customer Account"}
              </h2>
            </div>

            <div className="w-7 h-7" />
          </div>

          {/* Main Body Content */}
          <div className="flex-1 bg-white flex flex-col overflow-hidden">
            {/* Form */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sarah Johnson"
                  className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#F9FAF7] border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#073B2E] focus:bg-white font-medium transition-all"
                />
              </div>
            </div>

            {/* Mobile Phone */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Mobile Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 07123 456789"
                  className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#F9FAF7] border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#073B2E] focus:bg-white font-medium transition-all"
                />
              </div>
              <p className="text-[10px] text-slate-400 mt-1">
                Used to quote your pickup code at store till or delivery SMS.
              </p>
            </div>

            {/* Delivery Address */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Street Address
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. Flat 3B, 24 Victoria Road"
                  className="w-full py-2 pl-9 pr-3 rounded-xl bg-[#F9FAF7] border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#073B2E] focus:bg-white font-medium transition-all resize-none"
                />
              </div>
            </div>

            {/* UK Postcode */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                UK Postcode
              </label>
              <input
                type="text"
                value={postcode}
                onChange={(e) => setPostcode(e.target.value)}
                placeholder="e.g. SW1A 1AA"
                className="w-full h-10 px-3 rounded-xl bg-[#F9FAF7] border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#073B2E] focus:bg-white font-mono uppercase font-bold transition-all"
              />
            </div>

            {/* Save Button */}
            <div className="pt-2">
              <button
                type="submit"
                className="w-full h-11 rounded-xl bg-[#073B2E] hover:bg-[#052C22] text-white font-bold text-xs shadow-xs transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSavedNotice ? (
                  <>
                    <Check className="w-4 h-4 text-[#C5A059]" />
                    <span>Details Saved!</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 text-[#C5A059]" />
                    <span>Save Account Details</span>
                  </>
                )}
              </button>
            </div>

            {/* Terms & Privacy Footnote */}
            <div className="pt-2 text-center">
              <p className="text-[11px] text-slate-400">
                <button
                  type="button"
                  onClick={() => setIsTermsOpen(true)}
                  className="hover:text-[#073B2E] hover:underline underline-offset-2 transition-colors cursor-pointer"
                >
                  Terms &amp; Conditions
                </button>
                <span className="mx-1.5 text-slate-300">·</span>
                <button
                  type="button"
                  onClick={() => setIsTermsOpen(true)}
                  className="hover:text-[#073B2E] hover:underline underline-offset-2 transition-colors cursor-pointer"
                >
                  Privacy Policy
                </button>
              </p>
            </div>
          </form>
          </div>
        </div>
      </div>

      <TermsAndPrivacyModal
        isOpen={isTermsOpen}
        onClose={() => setIsTermsOpen(false)}
        initialSection="customer"
      />
    </div>
  );
}
