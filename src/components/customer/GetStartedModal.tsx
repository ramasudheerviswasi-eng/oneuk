"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  X,
  ArrowRight,
  ArrowLeft,
  ShoppingBag,
  Store,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  MapPin,
  Clock,
} from "lucide-react";

interface GetStartedModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type PortalRole = "customer" | "store" | "admin";

export function GetStartedModal({ isOpen, onClose }: GetStartedModalProps) {
  const router = useRouter();
  const [step, setStep] = useState<"screenA" | "screenB">("screenA");
  const [selectedRole, setSelectedRole] = useState<PortalRole>("customer");

  // Reset to screenA whenever modal reopens
  useEffect(() => {
    if (isOpen) {
      setStep("screenA");
      setSelectedRole("customer");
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

  const handleComplete = (role: PortalRole) => {
    try {
      localStorage.setItem("oneuk_onboarded_v1", "true");
    } catch {
      // Ignore localStorage restrictions
    }

    onClose();

    if (role === "store") {
      router.push("/store");
    } else if (role === "admin") {
      router.push("/admin");
    } else {
      router.push("/");
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/85 backdrop-blur-md transition-opacity cursor-pointer"
        aria-hidden="true"
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-md bg-[#071F18] border border-emerald-500/25 rounded-3xl shadow-2xl overflow-hidden flex flex-col text-white z-10 my-auto">
        {/* Subtle Ambient Radial Glow */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-80 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 left-1/2 -translate-x-1/2 w-80 h-80 bg-lime-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Top Control Bar */}
        <div className="relative px-5 pt-4 pb-1 flex items-center justify-between z-10">
          {step === "screenB" ? (
            <button
              onClick={() => setStep("screenA")}
              className="flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white transition-colors cursor-pointer py-1 px-2 rounded-lg hover:bg-white/10 active:scale-95"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          ) : (
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-950/70 border border-emerald-500/30 text-[10px] font-bold text-emerald-300 tracking-wide">
              <Sparkles className="w-3 h-3 text-[#A3E635]" />
              <span>OFFICIAL ONEUK</span>
            </div>
          )}

          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer active:scale-95 ml-auto"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* =================================================================== */}
        {/* STEP A: The Neon Delivery Wheel Showcase */}
        {/* =================================================================== */}
        {step === "screenA" && (
          <div className="relative px-6 pb-6 pt-2 flex flex-col items-center text-center z-10 space-y-4">
            {/* Master Neon Wheel Graphic */}
            <div className="relative w-52 h-52 sm:w-60 sm:h-60 aspect-square my-1 flex items-center justify-center select-none">
              {/* Outer Glow Halo */}
              <div className="absolute inset-2 rounded-full bg-lime-400/20 blur-xl animate-pulse" />
              <img
                src="/brand/oneuk-wheel-logo.png"
                alt="OneUK Neon Delivery Wheel"
                className="relative w-full h-full object-contain rounded-2xl drop-shadow-[0_0_25px_rgba(163,230,53,0.35)]"
              />
            </div>

            {/* Headline & Description */}
            <div className="space-y-1.5 max-w-sm">
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-tight">
                Your Local Grocery,
                <br />
                <span className="text-[#A3E635] drop-shadow-[0_0_12px_rgba(163,230,53,0.4)]">
                  Ready for Pickup
                </span>
              </h2>
              <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed">
                Order online from trusted neighborhood off-licence stores across
                the UK and collect at your convenience.
              </p>
            </div>

            {/* 3 Value Pillars */}
            <div className="grid grid-cols-3 gap-2 w-full pt-1">
              <div className="p-2.5 rounded-2xl bg-white/5 border border-white/10 flex flex-col items-center text-center">
                <Store className="w-4 h-4 text-[#A3E635] mb-1" />
                <span className="text-[10.5px] font-bold text-white leading-tight">
                  Local Stores
                </span>
                <span className="text-[9px] text-slate-400">Trusted shops</span>
              </div>

              <div className="p-2.5 rounded-2xl bg-white/5 border border-white/10 flex flex-col items-center text-center">
                <ShoppingBag className="w-4 h-4 text-[#A3E635] mb-1" />
                <span className="text-[10.5px] font-bold text-white leading-tight">
                  Pickup Only
                </span>
                <span className="text-[9px] text-slate-400">Zero wait-time</span>
              </div>

              <div className="p-2.5 rounded-2xl bg-white/5 border border-white/10 flex flex-col items-center text-center">
                <Clock className="w-4 h-4 text-[#A3E635] mb-1" />
                <span className="text-[10.5px] font-bold text-white leading-tight">
                  Same Day
                </span>
                <span className="text-[9px] text-slate-400">Flexible slots</span>
              </div>
            </div>

            {/* Dot Indicator */}
            <div className="flex items-center gap-1.5 pt-1">
              <span className="w-5 h-1.5 rounded-full bg-[#A3E635] shadow-xs" />
              <span className="w-1.5 h-1.5 rounded-full bg-white/20" />
              <span className="w-1.5 h-1.5 rounded-full bg-white/20" />
            </div>

            {/* CTA Button: Proceed to Step B */}
            <button
              onClick={() => setStep("screenB")}
              className="w-full py-3.5 px-6 rounded-2xl bg-[#A3E635] hover:bg-[#bbf758] text-[#071F18] font-black text-sm shadow-lg shadow-lime-500/25 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer mt-1"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4 text-[#071F18]" />
            </button>
          </div>
        )}

        {/* =================================================================== */}
        {/* STEP B: 3-Portal Role Switcher (Customer Default Selected) */}
        {/* =================================================================== */}
        {step === "screenB" && (
          <div className="relative px-5 pb-6 pt-2 flex flex-col z-10 space-y-4">
            <div className="space-y-1">
              <h3 className="text-lg font-black text-white tracking-tight">
                Choose Your Experience
              </h3>
              <p className="text-xs text-slate-300">
                Select your destination to enter the OneUK platform:
              </p>
            </div>

            {/* 3 Selectable Portals */}
            <div className="space-y-2.5">
              {/* 1. Shopper / Customer (Default) */}
              <div
                onClick={() => setSelectedRole("customer")}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                  selectedRole === "customer"
                    ? "bg-[#0A2E24] border-[#A3E635] shadow-md shadow-lime-500/10"
                    : "bg-white/5 border-white/10 hover:border-white/20"
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    selectedRole === "customer"
                      ? "bg-[#A3E635] text-[#071F18]"
                      : "bg-white/10 text-white"
                  }`}
                >
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-black text-white">
                      Customer Shopper
                    </h4>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-[#A3E635]/20 text-[#A3E635] border border-[#A3E635]/40">
                      Recommended
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                    Compare local grocery prices, browse off-licence deals, and
                    order for same-day store pickup.
                  </p>
                </div>
                <div className="flex-shrink-0 pt-0.5">
                  <div
                    className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                      selectedRole === "customer"
                        ? "border-[#A3E635] bg-[#A3E635] text-[#071F18]"
                        : "border-white/30"
                    }`}
                  >
                    {selectedRole === "customer" && (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                  </div>
                </div>
              </div>

              {/* 2. Store Owner / Merchant */}
              <div
                onClick={() => setSelectedRole("store")}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                  selectedRole === "store"
                    ? "bg-[#0A2E24] border-[#A3E635] shadow-md shadow-lime-500/10"
                    : "bg-white/5 border-white/10 hover:border-white/20"
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    selectedRole === "store"
                      ? "bg-[#A3E635] text-[#071F18]"
                      : "bg-white/10 text-white"
                  }`}
                >
                  <Store className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-black text-white">
                    Store Partner Portal
                  </h4>
                  <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                    Manage store catalog, view incoming orders, and scan
                    customer collection QR codes.
                  </p>
                </div>
                <div className="flex-shrink-0 pt-0.5">
                  <div
                    className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                      selectedRole === "store"
                        ? "border-[#A3E635] bg-[#A3E635] text-[#071F18]"
                        : "border-white/30"
                    }`}
                  >
                    {selectedRole === "store" && (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                  </div>
                </div>
              </div>

              {/* 3. Platform Admin */}
              <div
                onClick={() => setSelectedRole("admin")}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                  selectedRole === "admin"
                    ? "bg-[#0A2E24] border-[#A3E635] shadow-md shadow-lime-500/10"
                    : "bg-white/5 border-white/10 hover:border-white/20"
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    selectedRole === "admin"
                      ? "bg-[#A3E635] text-[#071F18]"
                      : "bg-white/10 text-white"
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-black text-white">
                    Platform Administrator
                  </h4>
                  <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                    Marketplace operations, store onboarding approvals, and
                    city-wide volume analytics.
                  </p>
                </div>
                <div className="flex-shrink-0 pt-0.5">
                  <div
                    className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                      selectedRole === "admin"
                        ? "border-[#A3E635] bg-[#A3E635] text-[#071F18]"
                        : "border-white/30"
                    }`}
                  >
                    {selectedRole === "admin" && (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Launch Action Button */}
            <button
              onClick={() => handleComplete(selectedRole)}
              className="w-full py-3.5 px-6 rounded-2xl bg-[#A3E635] hover:bg-[#bbf758] text-[#071F18] font-black text-sm shadow-lg shadow-lime-500/25 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              <span>
                {selectedRole === "customer"
                  ? "Enter Shopper Feed"
                  : selectedRole === "store"
                  ? "Open Store Portal"
                  : "Open Admin Dashboard"}
              </span>
              <ArrowRight className="w-4 h-4 text-[#071F18]" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
