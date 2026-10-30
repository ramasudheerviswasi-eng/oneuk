"use client";

import React, { useState, useEffect, useTransition } from "react";
import {
  addInventoryItem,
  toggleInventoryStock,
  updateInventoryPrice,
  deleteInventoryItem,
  createAndAttachCustomProduct,
  searchMasterCatalogAction,
} from "../actions";
import { getCategoryIcon } from "@/lib/icons";
import {
  Plus,
  Search,
  Check,
  X,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertCircle,
  Tag,
  Loader2,
} from "lucide-react";

interface MasterProduct {
  id: string;
  name: string;
  brand: string;
  category: string;
  pack_size: string;
  category_icon: string;
  image_url?: string | null;
}

interface InventoryItem {
  id: string;
  price: number;
  is_available: boolean;
  master_product_id: string;
  master_product: MasterProduct | null;
}

interface InventoryManagerProps {
  storeId: string;
  initialInventory: any[];
  masterProducts?: MasterProduct[];
}

export function InventoryManager({
  storeId,
  initialInventory,
  masterProducts = [],
}: InventoryManagerProps) {
  const [inventory, setInventory] = useState<InventoryItem[]>(initialInventory);
  const [searchTerm, setSearchTerm] = useState("");
  const [isPending, startTransition] = useTransition();

  // Modals & Forms
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [catalogSearch, setCatalogSearch] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<MasterProduct | null>(null);
  const [priceInput, setPriceInput] = useState("");

  // JIT Master Catalog State
  const [catalogProducts, setCatalogProducts] = useState<MasterProduct[]>(masterProducts);
  const [isCatalogLoading, setIsCatalogLoading] = useState(false);

  // Custom Product Creation
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customBrand, setCustomBrand] = useState("");
  const [customCategory, setCustomCategory] = useState("Pantry");
  const [customPackSize, setCustomPackSize] = useState("");
  const [customPrice, setCustomPrice] = useState("");

  // Product Tap-to-Edit Sheet State
  const [selectedItemForEdit, setSelectedItemForEdit] = useState<InventoryItem | null>(null);
  const [editModalPrice, setEditModalPrice] = useState("");
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  // Existing product IDs already on shelf
  const stockedProductIds = new Set(inventory.map((item) => item.master_product_id));

  // Load master catalog JIT on modal open or search input
  useEffect(() => {
    if (!isAddModalOpen) return;

    let isMounted = true;
    const fetchCatalog = async () => {
      setIsCatalogLoading(true);
      try {
        const res = await searchMasterCatalogAction(catalogSearch);
        if (isMounted && res.success && res.data) {
          setCatalogProducts(res.data);
        }
      } catch (err) {
        console.error("Error fetching catalog JIT:", err);
      } finally {
        if (isMounted) setIsCatalogLoading(false);
      }
    };

    const timer = setTimeout(
      () => {
        fetchCatalog();
      },
      catalogSearch ? 200 : 0
    );

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [isAddModalOpen, catalogSearch]);

  // Filtered master catalog for adding (excluding items already on shelf)
  const filteredCatalog = catalogProducts.filter(
    (product) => !stockedProductIds.has(product.id)
  );

  // Filtered active inventory for display
  const filteredInventory = inventory.filter((item) => {
    const prod = item.master_product;
    if (!prod) return false;
    const term = searchTerm.toLowerCase();
    return (
      prod.name.toLowerCase().includes(term) ||
      prod.brand.toLowerCase().includes(term) ||
      prod.category.toLowerCase().includes(term)
    );
  });

  // 1. Toggle stock availability (optimistic)
  async function handleToggleStock(item: InventoryItem, overrideStatus?: boolean) {
    const newStatus = overrideStatus !== undefined ? overrideStatus : !item.is_available;
    if (item.is_available === newStatus) return;

    // Optimistic update
    setInventory((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, is_available: newStatus } : i))
    );
    if (selectedItemForEdit && selectedItemForEdit.id === item.id) {
      setSelectedItemForEdit((prev) => (prev ? { ...prev, is_available: newStatus } : null));
    }

    startTransition(async () => {
      await toggleInventoryStock(item.id, newStatus);
    });
  }

  // 2. Save price edit from bottom sheet
  async function handleSaveModalPrice(item: InventoryItem) {
    const parsed = parseFloat(editModalPrice);
    if (isNaN(parsed) || parsed < 0) return;

    // Optimistic update
    setInventory((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, price: parsed } : i))
    );
    setSelectedItemForEdit(null);
    setIsConfirmingDelete(false);

    startTransition(async () => {
      await updateInventoryPrice(item.id, parsed);
    });
  }

  // 3. Remove item from shelf
  async function handleDeleteItem(item: InventoryItem) {
    setInventory((prev) => prev.filter((i) => i.id !== item.id));
    setSelectedItemForEdit(null);
    setIsConfirmingDelete(false);

    startTransition(async () => {
      await deleteInventoryItem(item.id);
    });
  }

  // 4. Add existing master product to shelf
  async function handleAddProduct() {
    if (!selectedProduct) return;
    const parsed = parseFloat(priceInput);
    if (isNaN(parsed) || parsed <= 0) {
      alert("Please enter a valid price (e.g. 1.35)");
      return;
    }

    startTransition(async () => {
      const res = await addInventoryItem(selectedProduct.id, parsed);
      if (res.success) {
        // Add to local state
        const newItem: InventoryItem = {
          id: Math.random().toString(),
          price: parsed,
          is_available: true,
          master_product_id: selectedProduct.id,
          master_product: selectedProduct,
        };
        setInventory((prev) => [newItem, ...prev]);
        setIsAddModalOpen(false);
        setSelectedProduct(null);
        setPriceInput("");
      } else {
        alert(res.message);
      }
    });
  }

  // 5. Create new custom product
  async function handleCreateCustom() {
    if (!customName.trim() || !customPackSize.trim()) {
      alert("Please enter at least product name and pack size.");
      return;
    }
    const parsed = parseFloat(customPrice);
    if (isNaN(parsed) || parsed <= 0) {
      alert("Please enter a valid price.");
      return;
    }

    startTransition(async () => {
      const res = await createAndAttachCustomProduct(
        customName,
        customBrand || "Standard",
        customCategory,
        customPackSize,
        parsed
      );
      if (res.success) {
        setIsCustomModalOpen(false);
        setCustomName("");
        setCustomBrand("");
        setCustomPackSize("");
        setCustomPrice("");
        window.location.reload();
      } else {
        alert(res.message);
      }
    });
  }

  const inStockCount = inventory.filter((i) => i.is_available).length;
  const outOfStockCount = inventory.length - inStockCount;

  return (
    <div className="space-y-4">
      {/* Top Action Row: Stats & Add Item Button */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-[11px] font-medium text-slate-500">
            Total products
          </span>
          <p className="text-xl font-bold text-slate-900 mt-0.5">{inventory.length}</p>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-[11px] font-medium text-emerald-700">
            In stock
          </span>
          <p className="text-xl font-bold text-emerald-700 mt-0.5">{inStockCount}</p>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-[11px] font-medium text-slate-500">
            Out of stock
          </span>
          <p className="text-xl font-bold text-slate-600 mt-0.5">{outOfStockCount}</p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="col-span-2 sm:col-span-1 bg-[#0B8E3B] hover:bg-[#087531] text-white rounded-2xl p-3.5 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all active:scale-98 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product</span>
        </button>
      </div>

      {/* Search on shelf */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Filter your shelf items (e.g. Milk, Bread, Tea)..."
          className="w-full bg-white rounded-xl border border-slate-200 pl-10 pr-4 py-2.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0B8E3B] focus:ring-4 focus:ring-[#0B8E3B]/10 shadow-2xs transition-all"
        />
      </div>

      {/* Shelf List */}
      {filteredInventory.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-emerald-50 text-[#0B8E3B] flex items-center justify-center mx-auto border border-emerald-100">
            <Tag className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Your shelf is empty</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Add products from the UK master grocery catalog to start appearing in nearby customer price searches.
            </p>
          </div>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B8E3B] hover:bg-[#087531] text-white text-xs font-bold shadow-xs active:scale-95 transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add First Product
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 shadow-xs overflow-hidden">
          {filteredInventory.map((item) => {
            const product = item.master_product;
            if (!product) return null;

            return (
              <div
                key={item.id}
                onClick={() => {
                  setSelectedItemForEdit(item);
                  setEditModalPrice(item.price.toFixed(2));
                  setIsConfirmingDelete(false);
                }}
                className="p-3.5 sm:p-4 flex items-center justify-between gap-3 hover:bg-slate-50/80 active:bg-slate-100/80 transition-colors cursor-pointer select-none group"
              >
                {/* Left: Thumbnail & Details */}
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center flex-shrink-0 overflow-hidden shadow-2xs">
                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-full h-full object-contain p-0.5"
                        onError={(e) => {
                          (e.currentTarget as HTMLElement).style.display = "none";
                        }}
                      />
                    ) : (
                      <span className="text-slate-700">
                        {getCategoryIcon(product.category_icon || "package")}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1 pr-1">
                    <h4 className="text-xs sm:text-sm font-semibold text-slate-900 leading-snug line-clamp-2 group-hover:text-[#0B8E3B] transition-colors">
                      {product.name}
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                      {product.pack_size} • {product.brand}
                    </p>
                  </div>
                </div>

                {/* Right: Clean Price & Stock Status */}
                <div className="flex flex-col items-end flex-shrink-0 pl-2">
                  <span className="text-sm sm:text-base font-bold text-slate-900 tracking-tight">
                    £{Number(item.price).toFixed(2)}
                  </span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        item.is_available ? "bg-emerald-500" : "bg-slate-400"
                      }`}
                    />
                    <span
                      className={`text-[10px] sm:text-[11px] font-semibold ${
                        item.is_available ? "text-emerald-700" : "text-slate-500"
                      }`}
                    >
                      {item.is_available ? "In Stock" : "Out of Stock"}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL 0: Tap-to-Edit Product Bottom Sheet */}
      {selectedItemForEdit && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div
            onClick={() => {
              setSelectedItemForEdit(null);
              setIsConfirmingDelete(false);
            }}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity animate-in fade-in cursor-pointer"
            aria-hidden="true"
          />
          <div className="relative z-10 bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl p-5 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto animate-in slide-in-from-bottom duration-200">
            {/* Grab handle indicator for mobile */}
            <div className="w-10 h-1 rounded-full bg-slate-200 mx-auto -mt-2 mb-1 sm:hidden" />

            {/* Product Header */}
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center flex-shrink-0 overflow-hidden shadow-2xs">
                  {selectedItemForEdit.master_product?.image_url ? (
                    <img
                      src={selectedItemForEdit.master_product.image_url}
                      alt={selectedItemForEdit.master_product.name}
                      className="w-full h-full object-contain p-1"
                    />
                  ) : (
                    <span className="text-[#0B8E3B]">
                      {getCategoryIcon(selectedItemForEdit.master_product?.category_icon || "package")}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 leading-snug line-clamp-2">
                    {selectedItemForEdit.master_product?.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {selectedItemForEdit.master_product?.pack_size} • {selectedItemForEdit.master_product?.brand}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setSelectedItemForEdit(null);
                  setIsConfirmingDelete(false);
                }}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Stock Availability Toggle */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Stock status
              </label>
              <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => handleToggleStock(selectedItemForEdit, true)}
                  className={`py-2.5 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    selectedItemForEdit.is_available
                      ? "bg-white text-emerald-800 shadow-xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  In Stock
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleStock(selectedItemForEdit, false)}
                  className={`py-2.5 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    !selectedItemForEdit.is_available
                      ? "bg-white text-rose-700 shadow-xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-rose-500" />
                  Out of Stock
                </button>
              </div>
            </div>

            {/* Price Input */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Store shelf price (£)
              </label>
              <div className="relative rounded-xl shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500 font-bold text-lg">
                  £
                </div>
                <input
                  type="number"
                  step="0.01"
                  autoFocus
                  required
                  value={editModalPrice}
                  onChange={(e) => setEditModalPrice(e.target.value)}
                  className="block w-full pl-8 pr-3.5 py-3 text-lg font-bold text-slate-900 rounded-xl border border-slate-300 focus:border-[#0B8E3B] focus:ring-4 focus:ring-[#0B8E3B]/10 outline-none transition-all"
                  placeholder="0.00"
                />
              </div>
              <p className="text-[11px] text-slate-500">
                Customers will see this live price when searching nearby.
              </p>
            </div>

            {/* Save Button */}
            <button
              onClick={() => handleSaveModalPrice(selectedItemForEdit)}
              disabled={isPending || !editModalPrice}
              className="w-full py-3 rounded-xl bg-[#0B8E3B] hover:bg-[#087531] text-white font-bold text-sm shadow-sm active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Check className="w-4 h-4" />
              )}
              Save Shelf Price
            </button>

            {/* Remove from Shelf Section */}
            <div className="pt-2 border-t border-slate-100">
              {isConfirmingDelete ? (
                <div className="p-3 bg-rose-50 rounded-xl border border-rose-100 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-rose-800">
                    Remove item from shelf?
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setIsConfirmingDelete(false)}
                      className="px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-rose-100 rounded-lg cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteItem(selectedItemForEdit)}
                      className="px-2.5 py-1 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
                    >
                      Confirm
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsConfirmingDelete(true)}
                  className="w-full py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove from shelf
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: Add from Master Catalog (5-Second Add) */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div
            onClick={() => {
              setIsAddModalOpen(false);
              setSelectedProduct(null);
            }}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity animate-in fade-in cursor-pointer"
            aria-hidden="true"
          />
          <div className="relative z-10 bg-white w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl max-h-[85vh] flex flex-col shadow-xl">
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Add Product to Shelf</h3>
                <p className="text-xs text-slate-500">
                  Select a product and enter your in-store price
                </p>
              </div>
              <button
                onClick={() => {
                  setIsAddModalOpen(false);
                  setSelectedProduct(null);
                }}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* If product selected: Price entry step */}
            {selectedProduct ? (
              <div className="p-5 space-y-4">
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white border border-emerald-100 flex items-center justify-center flex-shrink-0 overflow-hidden shadow-2xs">
                    {selectedProduct.image_url ? (
                      <img
                        src={selectedProduct.image_url}
                        alt={selectedProduct.name}
                        className="w-full h-full object-contain p-0.5"
                        onError={(e) => {
                          (e.currentTarget as HTMLElement).style.display = "none";
                        }}
                      />
                    ) : (
                      <span className="text-[#0B8E3B]">
                        {getCategoryIcon(selectedProduct.category_icon || "package")}
                      </span>
                    )}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      {selectedProduct.name}
                    </h4>
                    <p className="text-xs text-slate-600">
                      {selectedProduct.brand} • {selectedProduct.pack_size}
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Your store price (£) *
                  </label>
                  <div className="mt-1 relative rounded-xl shadow-xs">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500 font-bold">
                      £
                    </div>
                    <input
                      type="number"
                      step="0.01"
                      autoFocus
                      required
                      placeholder="e.g. 1.35"
                      value={priceInput}
                      onChange={(e) => setPriceInput(e.target.value)}
                      className="block w-full pl-8 pr-3.5 py-3 text-base font-bold text-slate-900 rounded-xl border border-slate-300 focus:border-[#0B8E3B] focus:ring-4 focus:ring-[#0B8E3B]/10 outline-none transition-all"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Customers will see this price when searching nearby.
                  </p>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => setSelectedProduct(null)}
                    className="flex-1 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Back to List
                  </button>
                  <button
                    onClick={handleAddProduct}
                    disabled={isPending || !priceInput}
                    className="flex-1 py-2.5 rounded-xl bg-[#0B8E3B] text-xs font-bold text-white hover:bg-[#087531] disabled:opacity-50 flex items-center justify-center gap-1.5 shadow-sm active:scale-98 transition-all cursor-pointer"
                  >
                    {isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Check className="w-4 h-4" />
                    )}
                    Save to Shelf
                  </button>
                </div>
              </div>
            ) : (
              // Search master products list
              <>
                <div className="p-3 border-b border-slate-100">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                    <input
                      type="text"
                      value={catalogSearch}
                      onChange={(e) => setCatalogSearch(e.target.value)}
                      placeholder="Search UK grocery catalog (Milk, Bread, Butter)..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0B8E3B] focus:ring-2 focus:ring-[#0B8E3B]/10 transition-all"
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2 max-h-96">
                  {isCatalogLoading && filteredCatalog.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500 space-y-2">
                      <Loader2 className="w-5 h-5 animate-spin text-[#0B8E3B] mx-auto" />
                      <p>Searching canonical catalog...</p>
                    </div>
                  ) : filteredCatalog.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-500 space-y-2">
                      <p>No unstocked items match "{catalogSearch}".</p>
                      <button
                        onClick={() => {
                          setIsAddModalOpen(false);
                          setIsCustomModalOpen(true);
                        }}
                        className="text-[#0B8E3B] font-bold hover:underline cursor-pointer"
                      >
                        + Create a new custom product
                      </button>
                    </div>
                  ) : (
                    filteredCatalog.map((product) => (
                      <div
                        key={product.id}
                        className="p-2.5 flex items-center justify-between hover:bg-slate-50 rounded-xl transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-white border border-slate-100 flex items-center justify-center flex-shrink-0 overflow-hidden shadow-2xs">
                            {product.image_url ? (
                              <img
                                src={product.image_url}
                                alt={product.name}
                                className="w-full h-full object-contain p-0.5"
                                onError={(e) => {
                                  (e.currentTarget as HTMLElement).style.display = "none";
                                }}
                              />
                            ) : (
                              <span className="text-[#0B8E3B]">
                                {getCategoryIcon(product.category_icon || "package", "w-4 h-4")}
                              </span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-xs font-bold text-slate-900 truncate">
                              {product.name}
                            </h4>
                            <p className="text-[10px] text-slate-500 truncate">
                              {product.brand} • {product.pack_size}
                            </p>
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            setSelectedProduct(product);
                            setPriceInput("");
                          }}
                          className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 hover:bg-[#0B8E3B] hover:text-white text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer active:scale-95"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Add
                        </button>
                      </div>
                    ))
                  )}
                </div>

                {/* Footer link to add custom */}
                <div className="p-3 bg-slate-50 border-t border-slate-200 text-center">
                  <button
                    onClick={() => {
                      setIsAddModalOpen(false);
                      setIsCustomModalOpen(true);
                    }}
                    className="text-xs font-bold text-[#0B8E3B] hover:underline flex items-center justify-center gap-1 mx-auto cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Item not listed? Add custom product
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* MODAL 2: Create Custom Product */}
      {isCustomModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div
            onClick={() => setIsCustomModalOpen(false)}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity animate-in fade-in cursor-pointer"
            aria-hidden="true"
          />
          <div className="relative z-10 bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">Add Custom Product</h3>
              <button
                onClick={() => setIsCustomModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700">Product Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sourdough Loaf"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-[#0B8E3B] focus:ring-2 focus:ring-[#0B8E3B]/10 focus:outline-none transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700">Brand</label>
                  <input
                    type="text"
                    placeholder="e.g. Local Bakery"
                    value={customBrand}
                    onChange={(e) => setCustomBrand(e.target.value)}
                    className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-[#0B8E3B] focus:ring-2 focus:ring-[#0B8E3B]/10 focus:outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">Pack / Size *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 500g or 1L"
                    value={customPackSize}
                    onChange={(e) => setCustomPackSize(e.target.value)}
                    className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-[#0B8E3B] focus:ring-2 focus:ring-[#0B8E3B]/10 focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700">Category</label>
                  <select
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-[#0B8E3B] focus:ring-2 focus:ring-[#0B8E3B]/10 focus:outline-none bg-white transition-all"
                  >
                    <option value="Dairy & Eggs">Dairy & Eggs</option>
                    <option value="Bakery">Bakery</option>
                    <option value="Fresh Produce">Fresh Produce</option>
                    <option value="Pantry">Pantry</option>
                    <option value="Beverages">Beverages</option>
                    <option value="Snacks">Snacks</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">Price (£) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="e.g. 2.50"
                    value={customPrice}
                    onChange={(e) => setCustomPrice(e.target.value)}
                    className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 font-bold focus:border-[#0B8E3B] focus:ring-2 focus:ring-[#0B8E3B]/10 focus:outline-none transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setIsCustomModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateCustom}
                disabled={isPending || !customName || !customPackSize || !customPrice}
                className="flex-1 py-2.5 rounded-xl bg-[#0B8E3B] hover:bg-[#087531] text-xs font-bold text-white disabled:opacity-50 flex items-center justify-center gap-1.5 shadow-sm active:scale-98 transition-all cursor-pointer"
              >
                {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                Add to Shelf
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
