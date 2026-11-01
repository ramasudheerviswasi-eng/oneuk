"use client";

import React, { useState, useMemo } from "react";
import { Search, Plus, Camera, Trash2, Loader2, Package, Info, Store, CheckCircle } from "lucide-react";
import { getCategoryIcon } from "@/lib/icons";
import { ImageCropModal } from "./ImageCropModal";
import { ContextualInfoSheet } from "@/components/common/ContextualInfoSheet";

interface MasterProduct {
  id: string;
  name: string;
  brand: string;
  category: string;
  pack_size: string;
  category_icon?: string;
  image_url?: string | null;
  created_at?: string;
}

interface CatalogTabProps {
  products: MasterProduct[];
  loading: boolean;
  onOpenAddModal: () => void;
  onQuickPhotoUpload: (productId: string, file: File) => void;
  onDeleteProduct: (productId: string, name: string) => void;
  updatingProductId: string | null;
}

export function CatalogTab({
  products,
  loading,
  onOpenAddModal,
  onQuickPhotoUpload,
  onDeleteProduct,
  updatingProductId,
}: CatalogTabProps) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [cropTargetProductId, setCropTargetProductId] = useState<string | null>(null);
  const [isInfoOpen, setIsInfoOpen] = useState(false);

  // Extract unique categories from products
  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ["all", ...Array.from(set).sort()];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const term = search.toLowerCase().trim();
    return products.filter((p) => {
      const matchesCat = selectedCategory === "all" || p.category === selectedCategory;
      const matchesSearch =
        !term ||
        (p.name && p.name.toLowerCase().includes(term)) ||
        (p.brand && p.brand.toLowerCase().includes(term)) ||
        (p.category && p.category.toLowerCase().includes(term));
      return matchesCat && matchesSearch;
    });
  }, [products, search, selectedCategory]);

  if (loading && products.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
        <Loader2 className="w-6 h-6 animate-spin text-[#073B2E] mx-auto" />
        <p className="text-xs font-semibold text-slate-500">Loading master catalog SKUs...</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Top Action Row: Search, Category Filter, and Add SKU */}
      <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search master catalog (Milk, Bread, Tea, Lurpak)..."
            className="w-full bg-white rounded-xl border border-slate-300 pl-10 pr-4 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#073B2E] shadow-2xs"
          />
        </div>

        <div className="flex items-center gap-2">
          {/* Category Dropdown */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:border-[#073B2E] shadow-2xs"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === "all" ? "All Categories" : cat}
              </option>
            ))}
          </select>

          {/* Add Product Button */}
          <button
            onClick={onOpenAddModal}
            className="px-3.5 py-2 rounded-xl bg-[#0F2747] hover:bg-[#163761] text-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all active:scale-95 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add product</span>
          </button>

          {/* Catalog Guide Trigger */}
          <button
            type="button"
            onClick={() => setIsInfoOpen(true)}
            className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-800 hover:bg-slate-100 border border-slate-200 shadow-2xs transition-all active:scale-90 cursor-pointer shrink-0"
            aria-label="Master catalog guide"
            title="What is the Master Catalog?"
          >
            <Info className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Catalog List */}
      <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden shadow-2xs">
        {filteredProducts.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            {search || selectedCategory !== "all"
              ? "No products matching current filter criteria."
              : "No canonical products in catalog yet."}
          </div>
        ) : (
          filteredProducts.map((p) => (
            <div
              key={p.id}
              className="p-3.5 sm:p-4 flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-white border border-slate-200/80 p-0.5 flex items-center justify-center flex-shrink-0 overflow-hidden shadow-2xs">
                  {p.image_url ? (
                    <img
                      src={p.image_url}
                      alt={p.name}
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        (e.currentTarget as HTMLElement).style.display = "none";
                      }}
                    />
                  ) : (
                    <span className="text-[#073B2E]">
                      {getCategoryIcon(p.category_icon || "package")}
                    </span>
                  )}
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

              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-lg hidden sm:inline-block">
                  {p.category}
                </span>

                {/* Quick Photo Upload Button */}
                <label className="cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors active:scale-95 shadow-2xs">
                  {updatingProductId === p.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#073B2E]" />
                  ) : (
                    <Camera className="w-3.5 h-3.5 text-slate-500" />
                  )}
                  <span className="hidden sm:inline">
                    {p.image_url ? "Change Photo" : "Upload Photo"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={updatingProductId === p.id}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setCropTargetProductId(p.id);
                        setCropFile(file);
                        e.target.value = "";
                      }
                    }}
                  />
                </label>

                {/* Delete Product */}
                <button
                  onClick={() => onDeleteProduct(p.id, p.name)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  title="Delete product"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* 1:1 Square Packshot Crop Modal */}
      <ImageCropModal
        isOpen={!!cropFile && !!cropTargetProductId}
        file={cropFile}
        onClose={() => {
          setCropFile(null);
          setCropTargetProductId(null);
        }}
        onCropComplete={(croppedFile) => {
          if (cropTargetProductId) {
            onQuickPhotoUpload(cropTargetProductId, croppedFile);
          }
          setCropFile(null);
          setCropTargetProductId(null);
        }}
      />

      {/* Master Catalog Guide Sheet (Instagram Geometry) */}
      <ContextualInfoSheet
        isOpen={isInfoOpen}
        onClose={() => setIsInfoOpen(false)}
        title="Master Catalog Guide"
        subtitle="Universal grocery blueprints shared across all partner stores"
        items={[
          {
            title: "Universal SKU Blueprints",
            badge: "Standardized",
            badgeColor: "bg-indigo-100 text-indigo-800",
            icon: Package,
            desc: "Global product entries (brand, pack size, category, verified studio photo) shared across the platform.",
          },
          {
            title: "Store Shelf Linking",
            badge: "Zero Re-entry",
            badgeColor: "bg-emerald-100 text-emerald-800",
            icon: Store,
            desc: "Independent shops search and attach these items to their shelf, instantly inheriting photography and details.",
          },
          {
            title: "Price Independence",
            badge: "Local Margins",
            badgeColor: "bg-amber-100 text-amber-800",
            icon: CheckCircle,
            desc: "Each store sets their own independent retail price; customer comparison feeds compare prices transparently.",
          },
        ]}
        footnote="- deleting a master SKU safely unlinks store inventories while preserving completed order receipts."
      />
    </div>
  );
}
