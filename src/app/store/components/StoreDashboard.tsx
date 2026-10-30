"use client";

import React, { useState, useEffect, useCallback } from "react";
import { InventoryManager } from "../inventory/InventoryManager";
import { OrdersPipeline, type StoreOrder } from "../orders/OrdersPipeline";
import { CameraQrScanner } from "../verify/CameraQrScanner";
import { StoreProfileView } from "./StoreProfileView";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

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
          <h1 className="text-lg sm:text-xl font-bold text-slate-900">
            Shelf Inventory
          </h1>
          <span className="text-xs font-semibold text-slate-400">
            {initialInventory.length} products
          </span>
        </div>
        <InventoryManager
          storeId={store.id}
          initialInventory={initialInventory}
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
            <h2 className="text-lg font-bold text-slate-900">Till & QR Scanner</h2>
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
        </div>
      )}

      {/* Tab 4: Store Profile */}
      <div className={activeTab === "profile" ? "block" : "hidden"}>
        <StoreProfileView store={store} />
      </div>
    </div>
  );
}
