"use client";

import React, { useState, useEffect, useCallback } from "react";
import { InventoryManager } from "../inventory/InventoryManager";
import { OrdersPipeline, type StoreOrder } from "../orders/OrdersPipeline";
import { CameraQrScanner } from "../verify/CameraQrScanner";
import { StoreProfileView } from "./StoreProfileView";
import Link from "next/link";
import { ArrowLeft, Info, Package, Tag, CheckCircle2, QrCode, Smartphone, Check } from "lucide-react";
import { ContextualInfoSheet } from "@/components/common/ContextualInfoSheet";

export type StoreTabType = "inventory" | "orders" | "verify" | "profile";

interface StoreDashboardProps {
  store: {
    id: string;
    name: string;
    address_line1?: string;
    city?: string;
    postcode: string;
    status: string;
    phone?: string;
  };
  initialInventory: any[];
  initialOrders: StoreOrder[];
}

export function StoreDashboard({
  store,
  initialInventory,
  initialOrders,
}: StoreDashboardProps) {
  const [activeTab, setActiveTab] = useState<StoreTabType>("inventory");
  const [orders, setOrders] = useState<StoreOrder[]>(initialOrders);
  const [isInventoryInfoOpen, setIsInventoryInfoOpen] = useState(false);
  const [isVerifyInfoOpen, setIsVerifyInfoOpen] = useState(false);

  // Synchronize with URL hash (#inventory, #orders, #verify, #profile)
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace("#", "") as StoreTabType;
      if (["inventory", "orders", "verify", "profile"].includes(hash)) {
        setActiveTab(hash);
      } else {
        setActiveTab("inventory");
      }
    };

    handleHashChange();
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  return (
    <div className="w-full">
      {/* Tab 1: Inventory */}
      <div className={activeTab === "inventory" ? "block" : "hidden"}>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <h1 className="text-lg sm:text-xl font-bold text-slate-900">
              Shelf Inventory
            </h1>
            <button
              type="button"
              onClick={() => setIsInventoryInfoOpen(true)}
              className="w-6 h-6 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-200/50 transition-all active:scale-90 cursor-pointer"
              aria-label="Shelf inventory guide"
              title="How shelf inventory works"
            >
              <Info className="w-3.5 h-3.5" />
            </button>
          </div>
          <span className="text-xs font-semibold text-slate-400">
            {initialInventory.length} products
          </span>
        </div>
        <InventoryManager
          storeId={store.id}
          initialInventory={initialInventory}
        />

        {/* Shelf Inventory Guide Sheet (Instagram Geometry) */}
        <ContextualInfoSheet
          isOpen={isInventoryInfoOpen}
          onClose={() => setIsInventoryInfoOpen(false)}
          title="Shelf Inventory Guide"
          subtitle="How your store's live shelf catalog operates"
          items={[
            {
              title: "Stock Availability Switch",
              badge: "0ms Feed Sync",
              badgeColor: "bg-emerald-100 text-emerald-800",
              icon: CheckCircle2,
              desc: "Toggle an item out-of-stock without deleting it; instantly removes it from customer search feeds.",
            },
            {
              title: "Master Catalog SKUs",
              badge: "Verified Barcodes",
              badgeColor: "bg-indigo-100 text-indigo-800",
              icon: Package,
              desc: "Universal grocery blueprints with verified studio photography so you don't have to photograph items.",
            },
            {
              title: "Custom Products",
              badge: "Shop Specials",
              badgeColor: "bg-amber-100 text-amber-800",
              icon: Tag,
              desc: "Create bespoke items unique to your shop (bakery, deli, local produce) with custom pack sizes.",
            },
            {
              title: "Tap-to-Edit Pricing",
              badge: "Live Tills",
              badgeColor: "bg-slate-100 text-slate-700",
              icon: Check,
              desc: "Tap any product tile to adjust shelf price, compare your margins, or delete an item permanently.",
            },
          ]}
          footnote="- shelf price and stock changes appear to nearby customers within 50ms of tapping."
        />
      </div>

      {/* Tab 2: Orders Pipeline */}
      <div className={activeTab === "orders" ? "block" : "hidden"}>
        <OrdersPipeline
          initialOrders={orders}
          storeId={store.id}
        />
      </div>

      {/* Tab 3: Till & QR Scanner (Camera only active when tab is visible) */}
      {activeTab === "verify" && (
        <div className="max-w-md mx-auto space-y-4 animate-in fade-in duration-150">
          <div className="text-center space-y-1">
            <div className="flex items-center justify-center gap-1.5">
              <h2 className="text-lg font-bold text-slate-900">Till & QR Scanner</h2>
              <button
                type="button"
                onClick={() => setIsVerifyInfoOpen(true)}
                className="w-5 h-5 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-800 hover:bg-slate-200/50 transition-all active:scale-90 cursor-pointer"
                aria-label="Till verification guide"
                title="How till verification works"
              >
                <Info className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Scan customer QR pass or verify 4-digit pickup code
            </p>
          </div>

          <CameraQrScanner defaultMode="camera" />

          <div className="text-center pt-1">
            <button
              onClick={() => {
                window.location.hash = "orders";
              }}
              className="text-xs text-slate-500 hover:text-slate-800 font-semibold inline-flex items-center gap-1 active:scale-95 transition-transform cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Live Orders</span>
            </button>
          </div>

          {/* Till & QR Verification Guide Sheet (Instagram Geometry) */}
          <ContextualInfoSheet
            isOpen={isVerifyInfoOpen}
            onClose={() => setIsVerifyInfoOpen(false)}
            title="Till & Collection Guide"
            subtitle="Fast pickup verification steps for store staff"
            items={[
              {
                title: "Customer QR Pass Scan",
                badge: "Fastest",
                badgeColor: "bg-emerald-100 text-emerald-800",
                icon: QrCode,
                desc: "Aim camera at the customer's phone QR pass to instantly open their order slip and items.",
              },
              {
                title: "4-Digit Pickup Code Fallback",
                badge: "Manual Backup",
                badgeColor: "bg-indigo-100 text-indigo-800",
                icon: Smartphone,
                desc: "Type the 4-digit numeric code quoted by the shopper if their phone screen is dim or damaged.",
              },
              {
                title: "Handover & Settlement",
                badge: "One-Tap Till",
                badgeColor: "bg-slate-100 text-slate-700",
                icon: Check,
                desc: "Verify packaged groceries, take payment at your shop till, and tap Complete Collection.",
              },
            ]}
            footnote="- completed collections update inventory ledgers and notify the customer in real-time."
          />
        </div>
      )}

      {/* Tab 4: Store Profile */}
      <div className={activeTab === "profile" ? "block" : "hidden"}>
        <StoreProfileView store={store} />
      </div>
    </div>
  );
}
