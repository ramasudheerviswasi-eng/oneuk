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

  // Quick Price Edit inline
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editPriceValue, setEditPriceValue] = useState("");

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

  // 1. Toggle stock availability
  async function handleToggleStock(item: InventoryItem) {
    const newStatus = !item.is_available;
    // Optimistic update
    setInventory((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, is_available: newStatus } : i))
    );

    startTransition(async () => {
      await toggleInventoryStock(item.id, newStatus);
    });
  }

  // 2. Save inline price edit
  async function handleSavePrice(item: InventoryItem) {
    const parsed = parseFloat(editPriceValue);
    if (isNaN(parsed) || parsed < 0) return;

    // Optimistic update
    setInventory((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, price: parsed } : i))
    );
    setEditingItemId(null);

    startTransition(async () => {
      await updateInventoryPrice(item.id, parsed);
    });
  }

  // 3. Remove item from shelf
  async function handleDeleteItem(item: InventoryItem) {
    if (!confirm(`Remove ${item.master_product?.name} from your shelf?`)) return;

    setInventory((prev) => prev.filter((i) => i.id !== item.id));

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
          <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
            Total Products
          </span>
          <p className="text-xl font-bold text-slate-900 mt-0.5">{inventory.length}</p>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-[11px] font-medium text-emerald-600 uppercase tracking-wider">
            In Stock
          </span>
          <p className="text-xl font-bold text-emerald-700 mt-0.5">{inStockCount}</p>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
            Out of Stock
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
            <h3 className="text-sm font-bold text-[#0F2747]">Your shelf is empty</h3>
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
            const isEditingPrice = editingItemId === item.id;

            return (
              <div
                key={item.id}
                className="p-3.5 sm:p-4 flex items-center justify-between gap-3 hover:bg-slate-50/60 transition-colors"
              >
                {/* Left: Icon & Details */}
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center flex-shrink-0 overflow-hidden shadow-2xs">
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

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-semibold text-slate-900 truncate">
                        {product.name}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        • {product.pack_size}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 truncate">
                      {product.brand} • {product.category}
                    </p>
                  </div>
                </div>

                {/* Right: Price & In-Stock Toggle */}
                <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
                  {/* Price */}
                  {isEditingPrice ? (
                    <div className="flex items-center gap-1">
                      <span className="text-xs font-bold text-slate-500">£</span>
                      <input
                        type="number"
                        step="0.01"
                        autoFocus
                        value={editPriceValue}
                        onChange={(e) => setEditPriceValue(e.target.value)}
                        className="w-16 px-1.5 py-1 text-xs font-bold border-2 border-[#0B8E3B] rounded-lg text-slate-900 focus:outline-none"
                      />
                      <button
                        onClick={() => handleSavePrice(item)}
                        className="p-1 text-[#0B8E3B] hover:bg-emerald-50 rounded-md active:scale-90 transition-transform"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setEditingItemId(null)}
                        className="p-1 text-slate-400 hover:bg-slate-100 rounded-md active:scale-90 transition-transform"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setEditingItemId(item.id);
                        setEditPriceValue(item.price.toFixed(2));
                      }}
                      className="group flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-50 text-slate-900 hover:text-[#0B8E3B] transition-colors cursor-pointer"
                      title="Click to edit price"
                    >
                      <span className="text-sm font-bold tracking-tight">
                        £{Number(item.price).toFixed(2)}
                      </span>
                      <Edit2 className="w-3 h-3 text-slate-400 group-hover:text-[#0B8E3B]" />
                    </button>
                  )}

                  {/* Stock Toggle Button */}
                  <button
                    onClick={() => handleToggleStock(item)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors flex items-center gap-1 ${
                      item.is_available
                        ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                        : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        item.is_available ? "bg-emerald-500" : "bg-slate-400"
                      }`}
                    />
                    {item.is_available ? "In Stock" : "Out"}
                  </button>

                  {/* Delete */}
                  <button
                    onClick={() => handleDeleteItem(item)}
                    className="p-1.5 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    title="Remove from shelf"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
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
                    <h4 className="text-sm font-extrabold text-[#0F2747]">
                      {selectedProduct.name}
                    </h4>
                    <p className="text-xs text-slate-600">
                      {selectedProduct.brand} • {selectedProduct.pack_size}
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                    Your Store Price (£) *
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
                            <h4 className="text-xs font-bold text-[#0F2747] truncate">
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
