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
  Sparkles,
  TrendingDown,
  Tag,
  AlertCircle,
  Loader2,
  SlidersHorizontal,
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
  const { addItem, updateQuantity, getItemQuantity } = useCart();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [rawProducts, setRawProducts] = useState<NearbyProductRow[]>([]);

  // Categories matching the official OneUK taxonomy
  const categories = [
    "All",
    "Fruits & Veg",
    "Dairy & Eggs",
    "Bakery",
    "Fresh Produce",
    "Pantry",
    "Beverages",
  ];

  // Fetch nearby products whenever location, radius, or search changes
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

  // Group multiple store inventory rows by canonical Master Product
  const groupedProducts: GroupedComparisonProduct[] = useMemo(() => {
    const map = new Map<string, GroupedComparisonProduct>();

    rawProducts.forEach((row) => {
      // Category filter matching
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

    // Ensure store listings for each product are strictly sorted lowest-price first
    map.forEach((item) => {
      item.listings.sort((a, b) => Number(a.price) - Number(b.price));
    });

    return Array.from(map.values());
  }, [rawProducts, selectedCategory]);

  return (
    <div className="space-y-5">
      {/* Search Input Bar (Matching Brand Board Mockup) */}
      <div className="relative">
        <Search className="w-5 h-5 absolute left-4 top-3.5 text-slate-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search for shops, products or categories (e.g. Milk, Bread, Lurpak)..."
          className="w-full bg-white rounded-2xl border border-slate-300/80 pl-11 pr-4 py-3.5 text-sm sm:text-base text-[#1F2937] placeholder:text-slate-400 focus:outline-none focus:border-[#0B8E3B] focus:ring-2 focus:ring-[#0B8E3B]/20 shadow-2xs"
        />
      </div>

      {/* Category Pills Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
              selectedCategory === cat
                ? "bg-[#0B8E3B] text-white shadow-xs"
                : "bg-white border border-slate-200 text-slate-600 hover:border-[#0B8E3B] hover:text-[#0B8E3B]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Feed Status Summary */}
      <div className="flex items-center justify-between text-xs text-slate-500 px-1">
        <span>
          Showing <strong className="text-[#0F2747]">{groupedProducts.length}</strong> products across nearby stores
        </span>
        <span className="text-[11px] font-bold text-[#0B8E3B] bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200/80 flex items-center gap-1">
          <TrendingDown className="w-3 h-3" />
          Sorted by lowest price
        </span>
      </div>

      {/* Feed Items */}
      {loading ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#0B8E3B] mx-auto" />
          <p className="text-sm font-semibold text-slate-600">
            Scanning nearby stores within {radiusMiles} miles...
          </p>
        </div>
      ) : groupedProducts.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Tag className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#0F2747]">
              No products found in this radius
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
              Try widening your radius ({radiusMiles} mi), searching for another item, or expanding your location.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {groupedProducts.map((group) => {
            const hasMultipleStores = group.listings.length > 1;
            const maxSavings = group.maxPrice - group.minPrice;

            return (
              <div
                key={group.masterProductId}
                className="bg-white rounded-2xl border border-slate-200 shadow-2xs hover:shadow-sm transition-shadow overflow-hidden flex flex-col"
              >
                {/* Product Header */}
                <div className="p-4 bg-gradient-to-b from-[#F2F4F7]/60 to-white border-b border-slate-100 flex items-start gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#F2F4F7] text-[#0F2747] flex items-center justify-center flex-shrink-0 shadow-2xs border border-slate-200">
                    {getCategoryIcon(group.categoryIcon, "w-6 h-6 text-[#0B8E3B]")}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[11px] font-black text-[#0B8E3B] uppercase tracking-wider">
                        {group.brand}
                      </span>
                      <span className="text-slate-300">•</span>
                      <span className="text-xs text-slate-500 font-medium">{group.category}</span>
                    </div>

                    <h3 className="text-sm font-extrabold text-[#0F2747] leading-tight mt-0.5">
                      {group.name}
                    </h3>
                    <p className="text-xs text-slate-500">{group.packSize}</p>
                  </div>

                  {/* Savings Badge */}
                  {hasMultipleStores && maxSavings > 0 && (
                    <div className="flex-shrink-0 bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 rounded-xl text-right">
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
                            ? "bg-emerald-50/50 hover:bg-emerald-50/80"
                            : "hover:bg-slate-50"
                        }`}
                      >
                        {/* Store Info */}
                        <div className="min-w-0 flex items-center gap-2">
                          <Store
                            className={`w-4 h-4 flex-shrink-0 ${
                              isCheapest ? "text-[#0B8E3B]" : "text-slate-400"
                            }`}
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-xs font-bold text-[#1F2937] truncate">
                                {listing.store_name}
                              </span>
                              {isCheapest && (
                                <span className="inline-flex items-center px-1.5 py-0.2 rounded-md text-[9px] font-black uppercase bg-[#0B8E3B] text-white tracking-wider">
                                  Best Price
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-slate-500 truncate block">
                              {listing.distance_miles.toFixed(1)} miles away
                            </span>
                          </div>
                        </div>

                        {/* Price & Add to Cart */}
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span
                            className={`text-sm font-black ${
                              isCheapest ? "text-[#0B8E3B]" : "text-[#0F2747]"
                            }`}
                          >
                            £{Number(listing.price).toFixed(2)}
                          </span>

                          {qtyInCart > 0 ? (
                            <div className="flex items-center gap-1 bg-[#0B8E3B] text-white rounded-lg px-1 py-0.5 shadow-2xs">
                              <button
                                onClick={() =>
                                  updateQuantity(listing.inventory_id, qtyInCart - 1)
                                }
                                className="p-0.5 hover:bg-[#087531] rounded cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-xs font-black px-1">
                                {qtyInCart}
                              </span>
                              <button
                                onClick={() =>
                                  updateQuantity(listing.inventory_id, qtyInCart + 1)
                                }
                                className="p-0.5 hover:bg-[#087531] rounded cursor-pointer"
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
                              className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-colors flex items-center gap-1 shadow-2xs cursor-pointer ${
                                isCheapest
                                  ? "bg-[#0B8E3B] hover:bg-[#087531] text-white"
                                  : "bg-[#F2F4F7] hover:bg-[#0B8E3B] hover:text-white text-[#0F2747]"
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
    </div>
  );
}
