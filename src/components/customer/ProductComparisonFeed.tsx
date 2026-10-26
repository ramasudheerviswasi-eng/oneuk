"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useLocation } from "@/context/LocationContext";
import { useCart } from "@/context/CartContext";
import { createClient } from "@/lib/supabase/client";
import { getCategoryIcon } from "@/lib/icons";
import {
  Search,
  Store,
  Plus,
  Minus,
  TrendingDown,
  Tag,
  Loader2,
  X,
  Milk,
  Wheat,
  Apple,
  Package,
  ShoppingBag,
  ArrowRight,
} from "lucide-react";

interface NearbyProductRow {
  inventory_id: string;
  master_product_id: string;
  product_name: string;
  product_brand: string;
  category: string;
  pack_size: string;
  category_icon: string;
  price: number;
  is_available: boolean;
  store_id: string;
  store_name: string;
  store_address: string;
  distance_miles: number;
}

interface GroupedComparisonProduct {
  masterProductId: string;
  name: string;
  brand: string;
  category: string;
  packSize: string;
  categoryIcon: string;
  minPrice: number;
  maxPrice: number;
  listings: NearbyProductRow[];
}

export function ProductComparisonFeed() {
  const { location, radiusMiles } = useLocation();
  const { totalItemCount, grandTotal, setIsCartOpen, addItem, updateQuantity, getItemQuantity } = useCart();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [rawProducts, setRawProducts] = useState<NearbyProductRow[]>([]);

  // Category filter chips
  const categoryChips = [
    { label: "All Items", icon: ShoppingBag, categoryMatch: "All" },
    { label: "Dairy & Eggs", icon: Milk, categoryMatch: "Dairy & Eggs" },
    { label: "Bakery", icon: Wheat, categoryMatch: "Bakery" },
    { label: "Fruits & Veg", icon: Apple, categoryMatch: "Fresh Produce" },
    { label: "Pantry", icon: Package, categoryMatch: "Pantry" },
  ];

  // Fetch nearby products
  useEffect(() => {
    if (!location) return;

    let isMounted = true;
    setLoading(true);

    const supabase = createClient();

    async function fetchProducts() {
      try {
        const { data, error } = await supabase.rpc("search_nearby_products", {
          user_lat: location!.lat,
          user_lng: location!.lng,
          radius_miles: radiusMiles,
          search_term: searchTerm.trim(),
        });

        if (error) {
          console.error("RPC Error:", error);
          if (isMounted) setLoading(false);
          return;
        }

        if (isMounted) {
          setRawProducts(data || []);
          setLoading(false);
        }
      } catch (err) {
        console.error("Fetch error:", err);
        if (isMounted) setLoading(false);
      }
    }

    const timer = setTimeout(fetchProducts, 150);
    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [location, radiusMiles, searchTerm]);

  // Group by canonical master product
  const groupedProducts: GroupedComparisonProduct[] = useMemo(() => {
    const map = new Map<string, GroupedComparisonProduct>();

    rawProducts.forEach((row) => {
      if (selectedCategory !== "All") {
        const isProduceMatch =
          (selectedCategory === "Fruits & Veg" && row.category === "Fresh Produce") ||
          (selectedCategory === "Fresh Produce" && row.category === "Fruits & Veg");
        if (row.category !== selectedCategory && !isProduceMatch) {
          return;
        }
      }

      if (!map.has(row.master_product_id)) {
        map.set(row.master_product_id, {
          masterProductId: row.master_product_id,
          name: row.product_name,
          brand: row.product_brand || "Standard",
          category: row.category,
          packSize: row.pack_size,
          categoryIcon: row.category_icon || "package",
          minPrice: Number(row.price),
          maxPrice: Number(row.price),
          listings: [],
        });
      }

      const item = map.get(row.master_product_id)!;
      item.listings.push(row);
      const p = Number(row.price);
      if (p < item.minPrice) item.minPrice = p;
      if (p > item.maxPrice) item.maxPrice = p;
    });

    // Sort listings lowest-price first
    map.forEach((item) => {
      item.listings.sort((a, b) => Number(a.price) - Number(b.price));
    });

    return Array.from(map.values());
  }, [rawProducts, selectedCategory]);

  return (
    <div className="space-y-4 pb-20 sm:pb-6">
      {/* Google-Grade Clean Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search milk, bread, eggs, apples, Lurpak..."
          className="w-full bg-white rounded-2xl border border-slate-200/90 pl-10 pr-10 py-3 text-xs sm:text-sm text-[#0F2747] placeholder:text-slate-400 shadow-2xs hover:border-slate-300 focus:outline-none focus:border-[#0B8E3B] focus:ring-4 focus:ring-[#0B8E3B]/10 transition-all"
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm("")}
            className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Segmented Category Filter Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {categoryChips.map((chip) => {
          const Icon = chip.icon;
          const isActive =
            selectedCategory === chip.categoryMatch ||
            (chip.categoryMatch === "Fresh Produce" && selectedCategory === "Fruits & Veg");

          return (
            <button
              key={chip.label}
              onClick={() =>
                setSelectedCategory(
                  chip.categoryMatch === "Fresh Produce" ? "Fruits & Veg" : chip.categoryMatch
                )
              }
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all active:scale-95 cursor-pointer shadow-2xs border ${
                isActive
                  ? "bg-[#0F2747] text-white border-[#0F2747] shadow-xs"
                  : "bg-white text-slate-700 border-slate-200/80 hover:bg-slate-50 hover:border-slate-300"
              }`}
            >
              <Icon
                className={`w-3.5 h-3.5 ${
                  isActive ? "text-[#A7D949]" : "text-slate-400"
                }`}
              />
              <span>{chip.label}</span>
            </button>
          );
        })}
      </div>

      {/* Feed Status Summary */}
      <div className="flex items-center justify-between text-xs text-slate-400 px-1 pt-0.5">
        <span>
          <strong className="text-[#0F2747] font-bold">{groupedProducts.length}</strong> items available nearby
        </span>
        <span className="text-[11px] font-semibold text-[#0B8E3B] flex items-center gap-1">
          <TrendingDown className="w-3.5 h-3.5" />
          Sorted by lowest price
        </span>
      </div>

      {/* Feed Items (Big-Tech Comparison Cards) */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center space-y-3">
          <Loader2 className="w-6 h-6 animate-spin text-[#0B8E3B] mx-auto" />
          <p className="text-xs font-semibold text-slate-500">
            Checking nearby store shelves...
          </p>
        </div>
      ) : groupedProducts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-8 text-center space-y-2">
          <div className="w-10 h-10 rounded-full bg-slate-50 text-slate-400 flex items-center justify-center mx-auto">
            <Tag className="w-5 h-5" />
          </div>
          <h3 className="text-xs font-bold text-[#0F2747]">
            No matching items found in this radius
          </h3>
          <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
            Try adjusting your search or expanding your location radius above.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
          {groupedProducts.map((group) => {
            const hasMultipleStores = group.listings.length > 1;
            const maxSavings = group.maxPrice - group.minPrice;

            return (
              <div
                key={group.masterProductId}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:border-slate-300 transition-all overflow-hidden flex flex-col"
              >
                {/* Product Header (Single-Axis Alignment) */}
                <div className="p-3.5 sm:p-4 border-b border-slate-100 flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-slate-50 text-[#0B8E3B] flex items-center justify-center flex-shrink-0 border border-slate-100">
                    {getCategoryIcon(group.categoryIcon, "w-5 h-5")}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {group.brand} • {group.category}
                    </p>
                    <h3 className="text-sm sm:text-base font-extrabold text-[#0F2747] leading-snug mt-0.5">
                      {group.name}
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">{group.packSize}</p>
                  </div>

                  {/* Savings Tag */}
                  {hasMultipleStores && maxSavings > 0 && (
                    <div className="flex-shrink-0 bg-emerald-50 border border-emerald-100 rounded-lg px-2 py-0.5 text-right">
                      <span className="text-[9px] uppercase font-bold text-[#0B8E3B] block leading-none">
                        Save up to
                      </span>
                      <span className="text-xs font-black text-emerald-800">
                        £{maxSavings.toFixed(2)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Nearby Stores Listings (Ranked Lowest Price First) */}
                <div className="divide-y divide-slate-100 p-2 flex-1 flex flex-col justify-start">
                  {group.listings.map((listing, idx) => {
                    const isCheapest = idx === 0;
                    const qtyInCart = getItemQuantity(listing.inventory_id);

                    return (
                      <div
                        key={listing.inventory_id}
                        className={`p-2.5 rounded-xl flex items-center justify-between gap-3 transition-colors ${
                          isCheapest
                            ? "bg-emerald-50/30 border-l-2 border-[#0B8E3B]"
                            : "hover:bg-slate-50/80"
                        }`}
                      >
                        {/* Store Info */}
                        <div className="min-w-0 flex items-center gap-2">
                          <Store
                            className={`w-3.5 h-3.5 flex-shrink-0 ${
                              isCheapest ? "text-[#0B8E3B]" : "text-slate-400"
                            }`}
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-xs font-bold text-[#0F2747] truncate">
                                {listing.store_name}
                              </span>
                              {isCheapest && (
                                <span className="inline-flex items-center px-1.5 py-0.2 rounded-md text-[9px] font-black uppercase bg-emerald-100 text-[#0B8E3B] tracking-wider">
                                  Best Price
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-slate-400 truncate block">
                              {listing.distance_miles.toFixed(1)} mi away
                            </span>
                          </div>
                        </div>

                        {/* Price & Add to Basket Button */}
                        <div className="flex items-center gap-2.5 flex-shrink-0">
                          <span className="text-sm font-black text-[#0F2747]">
                            £{Number(listing.price).toFixed(2)}
                          </span>

                          {qtyInCart > 0 ? (
                            <div className="flex items-center gap-1 bg-[#0B8E3B] text-white rounded-xl px-1.5 py-1 shadow-2xs">
                              <button
                                onClick={() =>
                                  updateQuantity(listing.inventory_id, qtyInCart - 1)
                                }
                                className="p-0.5 hover:bg-[#087531] rounded active:scale-90 transition-transform cursor-pointer"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-xs font-black px-1 min-w-[14px] text-center">
                                {qtyInCart}
                              </span>
                              <button
                                onClick={() =>
                                  updateQuantity(listing.inventory_id, qtyInCart + 1)
                                }
                                className="p-0.5 hover:bg-[#087531] rounded active:scale-90 transition-transform cursor-pointer"
                                aria-label="Increase quantity"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() =>
                                addItem({
                                  inventoryId: listing.inventory_id,
                                  masterProductId: listing.master_product_id,
                                  name: listing.product_name,
                                  brand: listing.product_brand,
                                  packSize: listing.pack_size,
                                  price: Number(listing.price),
                                  categoryIcon: listing.category_icon || "package",
                                  storeId: listing.store_id,
                                  storeName: listing.store_name,
                                  storeAddress: listing.store_address,
                                  distanceMiles: listing.distance_miles,
                                })
                              }
                              className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all active:scale-95 flex items-center gap-1 shadow-2xs cursor-pointer ${
                                isCheapest
                                  ? "bg-[#0B8E3B] hover:bg-[#087531] text-white"
                                  : "bg-[#F2F4F7] hover:bg-slate-200 text-[#0F2747]"
                              }`}
                            >
                              <Plus className="w-3.5 h-3.5" />
                              Add
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Floating Bottom Basket Bar for Mobile (Fitts's Law Ergonomics) */}
      {totalItemCount > 0 && (
        <div className="fixed bottom-4 left-3 right-3 sm:hidden z-40 animate-in slide-in-from-bottom duration-200">
          <button
            onClick={() => setIsCartOpen(true)}
            className="w-full bg-[#0F2747] text-white p-3.5 rounded-2xl shadow-xl flex items-center justify-between border border-slate-700/60 active:scale-98 transition-all cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#0B8E3B] flex items-center justify-center text-white">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold leading-tight">
                  {totalItemCount} {totalItemCount === 1 ? "item" : "items"}
                </p>
                <p className="text-[10px] text-slate-300">
                  Total: <strong className="text-[#A7D949]">£{grandTotal.toFixed(2)}</strong>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 text-xs font-bold text-[#A7D949] bg-white/10 px-3 py-1.5 rounded-xl border border-white/10">
              <span>View Basket</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </button>
        </div>
      )}
    </div>
  );
}
