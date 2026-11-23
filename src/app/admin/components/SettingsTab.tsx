"use client";

import React, { useState, useTransition } from "react";
import { Truck, ShieldCheck, Check, Loader2, Info, MapPin, DollarSign, Gift } from "lucide-react";
import { updateMarketplaceDeliverySettings } from "../actions";
import { ContextualInfoSheet } from "@/components/common/ContextualInfoSheet";

interface MarketplaceSettings {
  id: string;
  delivery_enabled: boolean;
  delivery_fee: number;
  free_delivery_threshold: number;
  max_delivery_radius_miles: number;
  updated_at?: string;
}

interface SettingsTabProps {
  settings: MarketplaceSettings | null;
  loading: boolean;
  onRefreshSettings?: () => void;
}

export function SettingsTab({
  settings,
  loading,
  onRefreshSettings,
}: SettingsTabProps) {
  const [deliveryEnabled, setDeliveryEnabled] = useState(
    settings ? settings.delivery_enabled : true
  );
  const [deliveryFee, setDeliveryFee] = useState(
    settings ? String(settings.delivery_fee) : "1.99"
  );
  const [freeThreshold, setFreeThreshold] = useState(
    settings ? String(settings.free_delivery_threshold) : "15.00"
  );
  const [radius, setRadius] = useState(
    settings ? String(settings.max_delivery_radius_miles) : "3.0"
  );
  const [isPending, startTransition] = useTransition();
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isInfoOpen, setIsInfoOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(false);

    const formData = new FormData();
    formData.append("deliveryEnabled", String(deliveryEnabled));
    formData.append("deliveryFee", deliveryFee);
    formData.append("freeDeliveryThreshold", freeThreshold);
    formData.append("maxDeliveryRadiusMiles", radius);

    startTransition(async () => {
      const res = await updateMarketplaceDeliverySettings(formData);
      if (res.success) {
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 3000);
        if (onRefreshSettings) onRefreshSettings();
      } else {
        alert(res.message || "Failed to save marketplace settings.");
      }
    });
  };

  if (loading && !settings) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
        <Loader2 className="w-6 h-6 animate-spin text-slate-600 mx-auto" />
        <p className="text-xs font-semibold text-slate-500">Loading delivery parameters...</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[#073B2E]">
            <Truck className="w-5 h-5" />
          </div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-slate-900">Delivery settings</h3>
            <button
              type="button"
              onClick={() => setIsInfoOpen(true)}
              className="w-5 h-5 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-all active:scale-90 cursor-pointer"
              aria-label="Delivery parameters guide"
              title="What do these delivery parameters mean?"
            >
              <Info className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Toggle Delivery System */}
          <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-200/80">
            <div>
              <p className="text-xs font-bold text-slate-900">Enable Doorstep Delivery</p>
              <p className="text-[11px] text-slate-500">
                Allow customers to order for direct home delivery in addition to store pickup
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={deliveryEnabled}
                onChange={(e) => setDeliveryEnabled(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#073B2E]"></div>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Delivery Fee */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Standard Delivery Fee (£)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-400">£</span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={deliveryFee}
                  onChange={(e) => setDeliveryFee(e.target.value)}
                  className="w-full bg-white rounded-xl border border-slate-300 pl-7 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#073B2E]"
                />
              </div>
              <p className="text-[10px] text-slate-400 mt-1">Charged on orders below the threshold</p>
            </div>

            {/* Free Delivery Threshold */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Free Delivery Minimum (£)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-400">£</span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={freeThreshold}
                  onChange={(e) => setFreeThreshold(e.target.value)}
                  className="w-full bg-white rounded-xl border border-slate-300 pl-7 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#073B2E]"
                />
              </div>
              <p className="text-[10px] text-slate-400 mt-1">Orders at or above this amount get free delivery. Enter £0 to disable free delivery completely.</p>
            </div>
          </div>

          {/* Delivery Radius */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Maximum Service Radius (Miles)
            </label>
            <input
              type="number"
              step="0.1"
              min="0.5"
              max="20"
              required
              value={radius}
              onChange={(e) => setRadius(e.target.value)}
              className="w-full bg-white rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#073B2E]"
            />
            <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
              <Info className="w-3 h-3 text-slate-400 inline" />
              Stores farther than this radius will not appear for delivery addresses
            </p>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
            {savedSuccess ? (
              <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                <Check className="w-4 h-4" />
                Saved
              </span>
            ) : (
              <span className="text-xs text-slate-400"></span>
            )}

            <button
              type="submit"
              disabled={isPending}
              className="px-5 py-2.5 rounded-xl bg-[#073B2E] hover:bg-[#052C22] text-white text-xs font-bold transition-all shadow-xs active:scale-95 disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>Save</span>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Delivery Settings Guide Sheet (Instagram Geometry) */}
      <ContextualInfoSheet
        isOpen={isInfoOpen}
        onClose={() => setIsInfoOpen(false)}
        title="Delivery Settings Guide"
        subtitle="Platform-wide delivery controls and radius thresholds"
        items={[
          {
            title: "Doorstep Delivery",
            badge: "Platform Switch",
            badgeColor: "bg-emerald-100 text-emerald-800",
            icon: Truck,
            desc: "Master platform toggle enabling customers to order for home delivery in addition to click-and-collect pickup.",
          },
          {
            title: "Standard Delivery Fee",
            badge: "Flat Rate",
            badgeColor: "bg-slate-100 text-slate-700",
            icon: DollarSign,
            desc: "The fixed delivery surcharge added to customer checkouts when doorstep fulfillment is selected.",
          },
          {
            title: "Free Delivery Threshold",
            badge: "Basket Incentive",
            badgeColor: "bg-indigo-100 text-indigo-800",
            icon: Gift,
            desc: "Minimum basket subtotal required before the platform automatically waives the customer delivery fee (£0.00).",
          },
          {
            title: "Max Delivery Radius",
            badge: "Geofence",
            badgeColor: "bg-blue-100 text-blue-800",
            icon: MapPin,
            desc: "Hard distance boundary in miles measured straight-line from customer postcode to participating stores.",
          },
        ]}
        footnote="- modified delivery rules apply across all active checkouts immediately upon saving."
      />
    </div>
  );
}
