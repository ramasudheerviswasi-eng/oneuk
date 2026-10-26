"use client";

import React, { useState, useEffect } from "react";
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

  const categories = [
    "All",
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

    const timer = setTimeout(fetchProducts, 250);
    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [location, radiusMiles, searchTerm]);

  // Group listings by Master Product (so customer sees 1 product card with all store prices)
  const groupedProducts: GroupedComparisonProduct[] = React.useMemo(() => {
    const map = new Map<string, GroupedComparisonProduct>();

    rawProducts.forEach((row) => {
      // Filter by category pill if not "All"
      if (selectedCategory !== "All" && row.category !== selectedCategory) {
        return;
      }

      if (!map.has(row.master_product_id)) {
        map.set(row.master_product_id, {
          masterProductId: row.master_product_id,
          name: row.product_name,
          brand: row.product_brand,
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
      {/* Search Input Bar */}
      <div className="relative">
        <Search className="w-5 h-5 absolute left-4 top-3.5 text-slate-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search groceries (e.g. Milk, Bread, Eggs, Lurpak, Apples)..."
          className="w-full bg-white rounded-2xl border border-slate-300/80 pl-11 pr-4 py-3.5 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 shadow-xs"
        />
      </div>

      {/* Category Pills Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
              selectedCategory === cat
                ? "bg-blue-600 text-white shadow-xs"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Feed Status Summary */}
      <div className="flex items-center justify-between text-xs text-slate-500 px-1">
        <span>
          Showing <strong>{groupedProducts.length}</strong> products across nearby stores
        </span>
        <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100 flex items-center gap-1">
          <TrendingDown className="w-3 h-3" />
          Sorted by lowest price
        </span>
      </div>

      {/* Feed Items */}
      {loading ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto" />
          <p className="text-sm font-medium text-slate-600">
            Scanning nearby stores within {radiusMiles} miles...
          </p>
        </div>
      ) : groupedProducts.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Tag className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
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
                <div className="p-4 bg-gradient-to-b from-slate-50 to-white border-b border-slate-100 flex items-start gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center flex-shrink-0 shadow-2xs border border-blue-100">
                    {getCategoryIcon(group.categoryIcon, "w-6 h-6")}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[11px] font-bold text-blue-700 uppercase tracking-wider">
                        {group.brand}
                      </span>
                      <span className="text-slate-300">•</span>
                      <span className="text-xs text-slate-500">{group.category}</span>
                    </div>

                    <h3 className="text-sm font-extrabold text-slate-900 leading-tight">
                      {group.name}
                    </h3>
                    <p className="text-xs text-slate-500">{group.packSize}</p>
                  </div>

                  {/* Savings Badge */}
                  {hasMultipleStores && maxSavings > 0 && (
                    <div className="flex-shrink-0 bg-emerald-50 border border-emerald-200/80 px-2 py-1 rounded-xl text-right">
                      <span className="text-[10px] uppercase font-bold text-emerald-700 block leading-none">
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
                            ? "bg-emerald-50/40 hover:bg-emerald-50/70"
                            : "hover:bg-slate-50"
                        }`}
                      >
                        {/* Store Info */}
                        <div className="min-w-0 flex items-center gap-2">
                          <Store
                            className={`w-4 h-4 flex-shrink-0 ${
                              isCheapest ? "text-emerald-600" : "text-slate-400"
                            }`}
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-xs font-bold text-slate-900 truncate">
                                {listing.store_name}
                              </span>
                              {isCheapest && (
                                <span className="inline-flex items-center px-1.5 py-0.2 rounded-md text-[9px] font-black uppercase bg-emerald-600 text-white tracking-wider">
                                  Cheapest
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
                              isCheapest ? "text-emerald-700" : "text-slate-900"
                            }`}
                          >
                            £{Number(listing.price).toFixed(2)}
                          </span>

                          {qtyInCart > 0 ? (
                            <div className="flex items-center gap-1 bg-blue-600 text-white rounded-lg px-1 py-0.5">
                              <button
                                onClick={() =>
                                  updateQuantity(listing.inventory_id, qtyInCart - 1)
                                }
                                className="p-0.5 hover:bg-blue-700 rounded"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-xs font-bold px-1">
                                {qtyInCart}
                              </span>
                              <button
                                onClick={() =>
                                  updateQuantity(listing.inventory_id, qtyInCart + 1)
                                }
                                className="p-0.5 hover:bg-blue-700 rounded"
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
                              className={`px-2.5 py-1.5 rounded-lg font-semibold text-xs transition-colors flex items-center gap-1 shadow-2xs ${
                                isCheapest
                                  ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                                  : "bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700"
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
