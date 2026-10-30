"use client";

import React, { useEffect, useRef } from "react";
import { X, Clock, CheckCircle2, ShoppingBag, Truck, Check, Radio } from "lucide-react";

interface OrderStatusInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  role?: "store" | "admin";
}

export function OrderStatusInfoModal({
  isOpen,
  onClose,
  role = "store",
}: OrderStatusInfoModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  // Close on outside click or ESC key
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        onClose();
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
        document.removeEventListener("keydown", handleKeyDown);
      };
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const statuses = [
    {
      title: "Active",
      badge: "bg-[#0F2747] text-white",
      icon: ShoppingBag,
      desc:
        role === "store"
          ? "Combined queue of orders needing immediate shop action (Pending + Ready)."
          : "All in-flight orders currently requiring store packing or courier dispatch.",
    },
    {
      title: "Pending",
      badge: "bg-amber-50 text-amber-800 border border-amber-200/80",
      icon: Clock,
      desc:
        role === "store"
          ? "New customer order placed; awaiting your shop to accept & pack items."
          : "Customer checked out; awaiting store acceptance and bagging.",
    },
    {
      title: "Ready",
      badge: "bg-emerald-50 text-emerald-800 border border-emerald-200/80",
      icon: CheckCircle2,
      desc:
        role === "store"
          ? "Items packed & waiting at your till for customer QR scan or courier collection."
          : "Packed by store; customer notified that pickup or delivery is ready.",
    },
    {
      title: "Out for Delivery",
      badge: "bg-blue-50 text-blue-800 border border-blue-200/80",
      icon: Truck,
      desc:
        role === "store"
          ? "Collected by courier; en route to customer doorstep."
          : "Dispatched courier en route with pocket card reader for doorstep payment.",
    },
    {
      title: "Completed",
      badge: "bg-slate-100 text-slate-700 border border-slate-200",
      icon: Check,
      desc:
        role === "store"
          ? "Till QR scanned, payment collected, and groceries handed over."
          : "Order verified, payment confirmed, and transaction finalized.",
    },
    {
      title: "Live Sync",
      badge: "bg-emerald-50 text-emerald-800 border border-emerald-200/80",
      icon: Radio,
      desc:
        role === "store"
          ? "Instant till connection; automatically chimes when new customer orders arrive."
          : "Live order connection; updates automatically as store status changes.",
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-guide-title"
    >
      <div
        ref={modalRef}
        className="bg-white rounded-3xl max-w-sm w-full p-5 sm:p-6 shadow-2xl border border-slate-200/90 space-y-4 animate-in zoom-in-95 duration-150 select-none"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3
              id="order-guide-title"
              className="text-base font-bold text-slate-900"
            >
              Order Status Guide
            </h3>
            <p className="text-[11px] text-slate-500 font-medium">
              What each order lifecycle stage means
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors active:scale-90 cursor-pointer"
            aria-label="Close guide"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Status items */}
        <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
          {statuses.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="p-2.5 rounded-2xl bg-slate-50/80 border border-slate-100 space-y-1"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-extrabold tracking-tight ${item.badge}`}
                  >
                    <Icon className="w-3 h-3" />
                    <span>{item.title}</span>
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed pl-0.5">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* Dismiss Button */}
        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-[#0F2747] hover:bg-slate-800 text-white font-bold text-xs shadow-xs active:scale-95 transition-all cursor-pointer"
        >
          Got it
        </button>
      </div>
    </div>
  );
}
