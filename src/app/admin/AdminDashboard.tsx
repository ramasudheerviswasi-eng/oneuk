"use client";

import React, { useState, useTransition } from "react";
import { updateStoreApprovalStatus, addMasterProduct, logoutAdmin } from "./actions";
import { getCategoryIcon } from "@/lib/icons";
import {
  Store,
  Package,
  ShoppingBag,
  CheckCircle,
  XCircle,
  AlertCircle,
  Plus,
  Search,
  LogOut,
  MapPin,
  Phone,
  Clock,
  ShieldCheck,
  TrendingUp,
  Users,
  X,
  Loader2,
} from "lucide-react";

interface AdminDashboardProps {
  initialStores: any[];
  initialProducts: any[];
  initialOrders: any[];
}

export function AdminDashboard({
  initialStores,
  initialProducts,
  initialOrders,
}: AdminDashboardProps) {
  const [stores, setStores] = useState(initialStores);
  const [products, setProducts] = useState(initialProducts);
  const [orders] = useState(initialOrders);
  const [activeTab, setActiveTab] = useState<"stores" | "products" | "orders">("stores");
  const [isPending, startTransition] = useTransition();

  // Search filters
  const [storeSearch, setStoreSearch] = useState("");
  const [productSearch, setProductSearch] = useState("");

  // Add Product Modal
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [newProdName, setNewProdName] = useState("");
  const [newProdBrand, setNewProdBrand] = useState("");
  const [newProdCategory, setNewProdCategory] = useState("Dairy & Eggs");
  const [newProdPackSize, setNewProdPackSize] = useState("");
  const [newProdIcon, setNewProdIcon] = useState("package");

  // Store status toggle
  const handleToggleStore = async (
    storeId: string,
    newStatus: "approved" | "pending" | "suspended"
  ) => {
    setStores((prev) =>
      prev.map((s) => (s.id === storeId ? { ...s, status: newStatus } : s))
    );

    startTransition(async () => {
      await updateStoreApprovalStatus(storeId, newStatus);
    });
  };

  // Add Master Product
  const handleAddProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim() || !newProdPackSize.trim()) return;

    const formData = new FormData();
    formData.append("name", newProdName.trim());
    formData.append("brand", newProdBrand.trim() || "Standard");
    formData.append("category", newProdCategory);
    formData.append("packSize", newProdPackSize.trim());
    formData.append("categoryIcon", newProdIcon);

    startTransition(async () => {
      const res = await addMasterProduct(formData);
      if (res.success) {
        setIsAddProductOpen(false);
        setNewProdName("");
        setNewProdBrand("");
        setNewProdPackSize("");
        window.location.reload();
      } else {
        alert(res.message);
      }
    });
  };

  const filteredStores = stores.filter((s) => {
    const term = storeSearch.toLowerCase();
    return (
      s.name.toLowerCase().includes(term) ||
      s.city.toLowerCase().includes(term) ||
      s.postcode.toLowerCase().includes(term)
    );
  });

  const filteredProducts = products.filter((p) => {
    const term = productSearch.toLowerCase();
    return (
      p.name.toLowerCase().includes(term) ||
      p.brand.toLowerCase().includes(term) ||
      p.category.toLowerCase().includes(term)
    );
  });

  const totalMarketplaceVolume = orders.reduce(
    (sum, o) => sum + Number(o.grand_total || 0),
    0
  );

  const uniqueShoppersCount = new Set(
    orders.map((o) => o.customer_phone?.trim()).filter(Boolean)
  ).size;

  return (
    <div className="space-y-6">
      {/* Overview Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase tracking-wider">
            <Store className="w-4 h-4 text-[#0B8E3B]" />
            <span>Total Stores</span>
          </div>
          <p className="text-2xl font-black text-[#0F2747] mt-1">{stores.length}</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center gap-2 text-[#0B8E3B] text-xs font-semibold uppercase tracking-wider">
            <CheckCircle className="w-4 h-4" />
            <span>Active Stores</span>
          </div>
          <p className="text-2xl font-black text-emerald-700 mt-1">
            {stores.filter((s) => s.status === "approved").length}
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase tracking-wider">
            <Package className="w-4 h-4 text-[#0F2747]" />
            <span>Master SKUs</span>
          </div>
          <p className="text-2xl font-black text-[#0F2747] mt-1">{products.length}</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase tracking-wider">
            <ShoppingBag className="w-4 h-4 text-blue-600" />
            <span>Total Orders</span>
          </div>
          <p className="text-2xl font-black text-[#0F2747] mt-1">{orders.length}</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase tracking-wider">
            <Users className="w-4 h-4 text-purple-600" />
            <span>Shoppers</span>
          </div>
          <p className="text-2xl font-black text-[#0F2747] mt-1">{uniqueShoppersCount}</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase tracking-wider">
            <TrendingUp className="w-4 h-4 text-[#0B8E3B]" />
            <span>GMV Volume</span>
          </div>
          <p className="text-2xl font-black text-[#0F2747] mt-1">
            £{totalMarketplaceVolume.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab("stores")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer flex items-center gap-2 ${
              activeTab === "stores"
                ? "bg-[#0F2747] text-white shadow-xs"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Store className="w-4 h-4" />
            <span>Stores ({stores.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("products")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer flex items-center gap-2 ${
              activeTab === "products"
                ? "bg-[#0F2747] text-white shadow-xs"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Master Catalog ({products.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("orders")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer flex items-center gap-2 ${
              activeTab === "orders"
                ? "bg-[#0F2747] text-white shadow-xs"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Orders Oversight ({orders.length})</span>
          </button>
        </div>

        {activeTab === "products" && (
          <button
            onClick={() => setIsAddProductOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 shadow-xs flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Canonical SKU</span>
          </button>
        )}
      </div>

      {/* TAB 1: STORES MANAGEMENT */}
      {activeTab === "stores" && (
        <div className="space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
            <input
              type="text"
              value={storeSearch}
              onChange={(e) => setStoreSearch(e.target.value)}
              placeholder="Search stores by name, city, or postcode..."
              className="w-full bg-white rounded-xl border border-slate-300 pl-10 pr-4 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden shadow-2xs">
            {filteredStores.map((store) => (
              <div
                key={store.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-bold text-slate-900">{store.name}</h3>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        store.status === "approved"
                          ? "bg-emerald-100 text-emerald-800"
                          : store.status === "suspended"
                          ? "bg-rose-100 text-rose-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {store.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {store.address_line1}, {store.city} ({store.postcode}) • GPS: {store.lat.toFixed(4)}, {store.lng.toFixed(4)}
                  </p>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">
                    Phone: {store.phone}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  {store.status !== "approved" ? (
                    <button
                      onClick={() => handleToggleStore(store.id, "approved")}
                      disabled={isPending}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500 shadow-2xs"
                    >
                      Approve Store
                    </button>
                  ) : (
                    <button
                      onClick={() => handleToggleStore(store.id, "suspended")}
                      disabled={isPending}
                      className="px-3 py-1.5 rounded-xl border border-slate-300 text-slate-700 hover:text-rose-600 hover:bg-rose-50 text-xs font-semibold transition-colors"
                    >
                      Suspend
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: MASTER CATALOG */}
      {activeTab === "products" && (
        <div className="space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
            <input
              type="text"
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
              placeholder="Search master products (Milk, Bread, Tea, Lurpak)..."
              className="w-full bg-white rounded-xl border border-slate-300 pl-10 pr-4 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden shadow-2xs">
            {filteredProducts.map((p) => (
              <div
                key={p.id}
                className="p-3.5 sm:p-4 flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center flex-shrink-0">
                    {getCategoryIcon(p.category_icon || "package")}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                      {p.name}
                    </h4>
                    <p className="text-xs text-slate-500 truncate">
                      {p.brand} • {p.pack_size}
                    </p>
                  </div>
                </div>

                <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
                  {p.category}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: GLOBAL ORDERS OVERSIGHT */}
      {activeTab === "orders" && (
        <div className="space-y-3">
          {orders.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center text-xs text-slate-500">
              No orders placed yet across the marketplace.
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((chk) => (
                <div
                  key={chk.id}
                  className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-3"
                >
                  <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-base font-black text-[#0B8E3B] bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200/80">
                        #{chk.pickup_code}
                      </span>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">{chk.customer_name}</h4>
                        <p className="text-xs text-slate-500 font-mono">
                          {chk.customer_phone} • {chk.pickup_time}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">
                        Grand Total
                      </span>
                      <span className="text-base font-black text-slate-900">
                        £{Number(chk.grand_total).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Split orders */}
                  <div className="space-y-1.5 pl-3 border-l-2 border-slate-200 text-xs">
                    {(chk.store_orders || []).map((so: any) => (
                      <div key={so.id} className="flex justify-between items-center text-slate-700">
                        <span className="font-semibold">
                          🏪 {so.stores?.name || "Store"}:
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                            {so.status}
                          </span>
                          <span className="font-bold text-slate-900">
                            £{Number(so.subtotal).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal: Add Canonical Master SKU */}
      {isAddProductOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setIsAddProductOpen(false)}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity animate-in fade-in cursor-pointer"
            aria-hidden="true"
          />
          <div className="relative z-10 bg-white w-full max-w-md rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">Add Canonical Master SKU</h3>
              <button
                onClick={() => setIsAddProductOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddProductSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700">Product Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sourdough Loaf"
                  value={newProdName}
                  onChange={(e) => setNewProdName(e.target.value)}
                  className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700">Brand</label>
                  <input
                    type="text"
                    placeholder="e.g. Hovis or Warburtons"
                    value={newProdBrand}
                    onChange={(e) => setNewProdBrand(e.target.value)}
                    className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">Pack Size *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 800g, 2L, 6 Pack"
                    value={newProdPackSize}
                    onChange={(e) => setNewProdPackSize(e.target.value)}
                    className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700">Category</label>
                  <select
                    value={newProdCategory}
                    onChange={(e) => setNewProdCategory(e.target.value)}
                    className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none bg-white"
                  >
                    <option value="Dairy & Eggs">Dairy & Eggs</option>
                    <option value="Bakery">Bakery</option>
                    <option value="Fresh Produce">Fresh Produce</option>
                    <option value="Pantry">Pantry</option>
                    <option value="Beverages">Beverages</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">Icon</label>
                  <select
                    value={newProdIcon}
                    onChange={(e) => setNewProdIcon(e.target.value)}
                    className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none bg-white"
                  >
                    <option value="package">Package</option>
                    <option value="milk">Milk</option>
                    <option value="wheat">Bread / Grain</option>
                    <option value="egg">Egg</option>
                    <option value="coffee">Tea / Coffee</option>
                    <option value="apple">Produce</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddProductOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending || !newProdName || !newProdPackSize}
                  className="flex-1 py-2.5 rounded-xl bg-[#0B8E3B] hover:bg-[#087531] text-xs font-bold text-white disabled:opacity-50 flex items-center justify-center gap-1.5 shadow-sm active:scale-98 transition-all cursor-pointer"
                >
                  {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  Add SKU
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
