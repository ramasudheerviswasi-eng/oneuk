"use client";

import React, { useState, useEffect, useCallback, useTransition } from "react";
import {
  Store,
  Package,
  ShoppingBag,
  Sliders,
  Loader2,
} from "lucide-react";

import {
  type AdminSummaryData,
  getAdminJitSummary,
  getAdminStoresAction,
  getAdminProductsAction,
  getAdminOrdersAction,
  getAdminDeliverySettingsAction,
  updateStoreApprovalStatus,
  updateMasterProductImage,
  deleteMasterProduct,
} from "./actions";

import { AdminMetricsBar } from "./components/AdminMetricsBar";
import { StoresTab } from "./components/StoresTab";
import { CatalogTab } from "./components/CatalogTab";
import { OrdersTab } from "./components/OrdersTab";
import { SettingsTab } from "./components/SettingsTab";
import { AddProductModal } from "./components/AddProductModal";

interface AdminDashboardProps {
  initialSummary: AdminSummaryData;
}

type TabType = "stores" | "products" | "orders" | "settings";

export function AdminDashboard({ initialSummary }: AdminDashboardProps) {
  // Telemetry & Summary State
  const [summary, setSummary] = useState<AdminSummaryData>(initialSummary);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Active Tab & Deep-link URL hash synchronization
  const [activeTab, setActiveTab] = useState<TabType>("stores");
  const [isPending, startTransition] = useTransition();

  // JIT Module Load Tracker (caching loaded tab payloads)
  const [loadedModules, setLoadedModules] = useState<Record<TabType, boolean>>({
    stores: false,
    products: false,
    orders: false,
    settings: false,
  });

  // Tab Data States
  const [stores, setStores] = useState<any[]>([]);
  const [storesLoading, setStoresLoading] = useState(false);

  const [products, setProducts] = useState<any[]>([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [updatingProductId, setUpdatingProductId] = useState<string | null>(null);
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);

  const [orders, setOrders] = useState<any[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const [settings, setSettings] = useState<any | null>(null);
  const [settingsLoading, setSettingsLoading] = useState(false);

  // 1. URL Hash Synchronization (preserves tab across reload & supports bookmarks)
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace("#", "") as TabType;
      if (["stores", "products", "orders", "settings"].includes(hash)) {
        setActiveTab(hash);
      } else {
        setActiveTab("stores");
      }
    };

    window.addEventListener("hashchange", handleHashChange);
    handleHashChange();

    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const switchTab = (tab: TabType) => {
    window.history.pushState(null, "", `#${tab}`);
    setActiveTab(tab);
  };

  // 2. JIT Data Fetchers (Loaded on-demand only when requested)
  const fetchStores = useCallback(async (force = false) => {
    if (loadedModules.stores && !force) return;
    setStoresLoading(true);
    try {
      const res = await getAdminStoresAction();
      if (res.success && res.data) {
        setStores(res.data);
      }
      setLoadedModules((prev) => ({ ...prev, stores: true }));
    } catch (err) {
      console.error("Failed to load stores JIT:", err);
    } finally {
      setStoresLoading(false);
    }
  }, [loadedModules.stores]);

  const fetchProducts = useCallback(async (force = false) => {
    if (loadedModules.products && !force) return;
    setProductsLoading(true);
    try {
      const res = await getAdminProductsAction();
      if (res.success && res.data) {
        setProducts(res.data);
      }
      setLoadedModules((prev) => ({ ...prev, products: true }));
    } catch (err) {
      console.error("Failed to load master catalog JIT:", err);
    } finally {
      setProductsLoading(false);
    }
  }, [loadedModules.products]);

  const fetchOrders = useCallback(async (force = false) => {
    if (loadedModules.orders && !force) return;
    setOrdersLoading(true);
    try {
      const res = await getAdminOrdersAction();
      if (res.success && res.data) {
        setOrders(res.data);
      }
      setLoadedModules((prev) => ({ ...prev, orders: true }));
    } catch (err) {
      console.error("Failed to load orders JIT:", err);
    } finally {
      setOrdersLoading(false);
    }
  }, [loadedModules.orders]);

  const fetchSettings = useCallback(async (force = false) => {
    if (loadedModules.settings && !force) return;
    setSettingsLoading(true);
    try {
      const res = await getAdminDeliverySettingsAction();
      if (res.success) {
        setSettings(res.data);
      }
      setLoadedModules((prev) => ({ ...prev, settings: true }));
    } catch (err) {
      console.error("Failed to load settings JIT:", err);
    } finally {
      setSettingsLoading(false);
    }
  }, [loadedModules.settings]);

  // 3. Trigger JIT Query ONLY when the tab is currently active
  useEffect(() => {
    if (activeTab === "stores") {
      fetchStores();
    } else if (activeTab === "products") {
      fetchProducts();
    } else if (activeTab === "orders") {
      fetchOrders();
    } else if (activeTab === "settings") {
      fetchSettings();
    }
  }, [activeTab, fetchStores, fetchProducts, fetchOrders, fetchSettings]);

  // 4. Global Refresh Handler
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const [newSummary] = await Promise.all([
        getAdminJitSummary(),
        activeTab === "stores"
          ? fetchStores(true)
          : activeTab === "products"
          ? fetchProducts(true)
          : activeTab === "orders"
          ? fetchOrders(true)
          : fetchSettings(true),
      ]);
      setSummary(newSummary);
      setLastUpdated(new Date());
    } catch (e) {
      console.error("Refresh error:", e);
    } finally {
      setIsRefreshing(false);
    }
  };

  // 5. Store Status Toggle with Optimistic Feedback
  const handleToggleStoreStatus = async (
    storeId: string,
    newStatus: "approved" | "pending" | "suspended"
  ) => {
    setStores((prev) =>
      prev.map((s) => (s.id === storeId ? { ...s, status: newStatus } : s))
    );

    // Optimistically update summary metrics
    setSummary((prev) => {
      const prevStore = stores.find((s) => s.id === storeId);
      let activeDiff = 0;
      let pendingDiff = 0;
      if (prevStore?.status === "approved" && newStatus !== "approved") activeDiff -= 1;
      if (prevStore?.status !== "approved" && newStatus === "approved") activeDiff += 1;
      if (prevStore?.status === "pending" && newStatus !== "pending") pendingDiff -= 1;
      if (prevStore?.status !== "pending" && newStatus === "pending") pendingDiff += 1;

      return {
        ...prev,
        activeStores: Math.max(0, prev.activeStores + activeDiff),
        pendingStores: Math.max(0, prev.pendingStores + pendingDiff),
      };
    });

    startTransition(async () => {
      await updateStoreApprovalStatus(storeId, newStatus);
    });
  };

  // 6. Quick Photo Upload on Master Catalog Item
  const handleQuickPhotoUpload = async (productId: string, file: File) => {
    setUpdatingProductId(productId);
    const formData = new FormData();
    formData.append("imageFile", file);

    const res = await updateMasterProductImage(productId, formData);
    if (res.success && res.data?.imageUrl) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId ? { ...p, image_url: res.data!.imageUrl } : p
        )
      );
    } else {
      alert(res.message || "Failed to update image.");
    }
    setUpdatingProductId(null);
  };

  // 7. Delete SKU from Catalog
  const handleDeleteProduct = async (productId: string, name: string) => {
    if (!confirm(`Are you sure you want to remove "${name}" from the canonical catalog?`)) return;
    startTransition(async () => {
      const res = await deleteMasterProduct(productId);
      if (res.success) {
        setProducts((prev) => prev.filter((p) => p.id !== productId));
        setSummary((prev) => ({
          ...prev,
          masterSkus: Math.max(0, prev.masterSkus - 1),
        }));
      } else {
        alert(res.message);
      }
    });
  };

  // 8. Add Product Success Callback
  const handleProductAdded = (newProduct: any) => {
    setProducts((prev) => [newProduct, ...prev]);
    setSummary((prev) => ({
      ...prev,
      masterSkus: prev.masterSkus + 1,
    }));
  };

  return (
    <div className="space-y-6">
      {/* Telemetry KPI Metrics Bar with Live Sync */}
      <AdminMetricsBar
        summary={summary}
        isRefreshing={isRefreshing}
        onRefresh={handleRefresh}
        lastUpdated={lastUpdated}
      />

      {/* Navigation Sub-Tabs Bar */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-2 overflow-x-auto">
        <div className="flex items-center gap-2">
          {/* Stores Tab */}
          <button
            onClick={() => switchTab("stores")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer flex items-center gap-2 shrink-0 ${
              activeTab === "stores"
                ? "bg-[#073B2E] text-white shadow-xs"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Store className="w-4 h-4" />
            <span>Stores</span>
            <span className={`text-[11px] px-1.5 py-0.2 rounded-full ${
              activeTab === "stores" ? "bg-emerald-800 text-emerald-100" : "bg-slate-100 text-slate-500"
            }`}>
              {summary.totalStores}
            </span>
          </button>

          {/* Catalog Tab */}
          <button
            onClick={() => switchTab("products")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer flex items-center gap-2 shrink-0 ${
              activeTab === "products"
                ? "bg-[#073B2E] text-white shadow-xs"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Catalog</span>
            <span className={`text-[11px] px-1.5 py-0.2 rounded-full ${
              activeTab === "products" ? "bg-emerald-800 text-emerald-100" : "bg-slate-100 text-slate-500"
            }`}>
              {summary.masterSkus}
            </span>
          </button>

          {/* Orders Tab */}
          <button
            onClick={() => switchTab("orders")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer flex items-center gap-2 shrink-0 ${
              activeTab === "orders"
                ? "bg-[#073B2E] text-white shadow-xs"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Orders</span>
            <span className={`text-[11px] px-1.5 py-0.2 rounded-full ${
              activeTab === "orders" ? "bg-emerald-800 text-emerald-100" : "bg-slate-100 text-slate-500"
            }`}>
              {summary.totalOrders}
            </span>
          </button>

          {/* Settings Tab */}
          <button
            onClick={() => switchTab("settings")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer flex items-center gap-2 shrink-0 ${
              activeTab === "settings"
                ? "bg-[#073B2E] text-white shadow-xs"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>Settings</span>
          </button>
        </div>
      </div>

      {/* TAB CONTENT (Rendered with JIT caching) */}
      {activeTab === "stores" && (
        <StoresTab
          stores={stores}
          loading={storesLoading}
          onToggleStatus={handleToggleStoreStatus}
          isPending={isPending}
        />
      )}

      {activeTab === "products" && (
        <CatalogTab
          products={products}
          loading={productsLoading}
          onOpenAddModal={() => setIsAddProductOpen(true)}
          onQuickPhotoUpload={handleQuickPhotoUpload}
          onDeleteProduct={handleDeleteProduct}
          updatingProductId={updatingProductId}
        />
      )}

      {activeTab === "orders" && (
        <OrdersTab
          orders={orders}
          loading={ordersLoading}
          onRefreshOrders={() => fetchOrders(true)}
        />
      )}

      {activeTab === "settings" && (
        <SettingsTab
          settings={settings}
          loading={settingsLoading}
          onRefreshSettings={() => fetchSettings(true)}
        />
      )}

      {/* Modal: Add Canonical SKU */}
      <AddProductModal
        isOpen={isAddProductOpen}
        onClose={() => setIsAddProductOpen(false)}
        onProductAdded={handleProductAdded}
      />
    </div>
  );
}
