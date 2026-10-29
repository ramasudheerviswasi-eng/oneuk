"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { useLocation } from "@/context/LocationContext";
import { useCart } from "@/context/CartContext";
import { createClient } from "@/lib/supabase/client";
import { getCategoryIcon } from "@/lib/icons";
import { FeedCardSkeleton } from "@/app/loading";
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
  image_url: string | null;
  price: number;
  is_available: boolean;
  store_id: string;
  store_name: string;
  store_address: string;
  store_logo_url: string | null;
  distance_miles: number;
}

interface GroupedComparisonProduct {
  masterProductId: string;
  name: string;
  brand: string;
  category: string;
  packSize: string;
  categoryIcon: string;
  imageUrl?: string | null;
  minPrice: number;
  maxPrice: number;
  listings: NearbyProductRow[];
}

function ProductPackshotHero({
  src,
  alt,
  categoryIcon,
}: {
  src?: string | null;
  alt: string;
  categoryIcon: string;
}) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div className="w-full aspect-[4/3] sm:aspect-square max-h-44 sm:max-h-48 rounded-xl bg-slate-50/80 border border-slate-100 flex items-center justify-center text-slate-300">
        {getCategoryIcon(categoryIcon, "w-8 h-8 opacity-40")}
      </div>
    );
  }

  return (
    <div className="w-full aspect-[4/3] sm:aspect-square max-h-44 sm:max-h-48 rounded-xl bg-[#F8FAFC]/80 border border-slate-100/90 p-2.5 flex items-center justify-center overflow-hidden">
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        onError={() => setHasError(true)}
        className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
      />
    </div>
  );
}

export function ProductComparisonFeed() {
  const { location, radiusMiles } = useLocation();
  const { totalItemCount, grandTotal, setIsCartOpen, addItem, updateQuantity, getItemQuantity } = useCart();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [rawProducts, setRawProducts] = useState<NearbyProductRow[]>([]);

  // Progressive Lazy-Loading Batching (Just-in-Time Rendering)
  const BATCH_SIZE = 6;
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  // Reset pagination batch when search or category filter changes
  useEffect(() => {
    setVisibleCount(BATCH_SIZE);
  }, [searchTerm, selectedCategory]);

  // Category filter chips
  const categoryChips = [
    { label: "All", icon: ShoppingBag, categoryMatch: "All" },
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
        const { data, error } = await supabase.rpc("search_nearby_products_v2", {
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
          setRawProducts((data as unknown as NearbyProductRow[]) || []);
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
          imageUrl: row.image_url || null,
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

  // Progressive Lazy-Loaded Slice (Just-in-Time DOM budget)
  const displayedProducts = useMemo(() => {
    return groupedProducts.slice(0, visibleCount);
  }, [groupedProducts, visibleCount]);

  // IntersectionObserver for just-in-time scroll loading
  useEffect(() => {
    if (visibleCount >= groupedProducts.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisibleCount((prev) => Math.min(prev + BATCH_SIZE, groupedProducts.length));
        }
      },
      { rootMargin: "300px" }
    );

    const currentRef = loadMoreRef.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
      observer.disconnect();
    };
  }, [visibleCount, groupedProducts.length, BATCH_SIZE]);

  return (
    <div className="space-y-4 pb-20 sm:pb-6">
      {/* Google-Grade Clean Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-[50%] pointer-events-none" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search milk, bread, eggs, apples, Lurpak..."
          className="w-full h-11 bg-white rounded-2xl border border-slate-200/90 pl-10 pr-10 text-xs sm:text-sm text-[#0F2747] placeholder:text-slate-400 shadow-2xs hover:border-slate-300 focus:outline-none focus:border-[#0B8E3B] focus:ring-4 focus:ring-[#0B8E3B]/10 transition-all"
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm("")}
            className="absolute right-3.5 top-1/2 -translate-y-[50%] text-slate-400 hover:text-slate-600 cursor-pointer p-1"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Segmented Category Filter Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none -mx-1 px-1">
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
      <div className="flex items-center justify-between text-xs text-slate-500 px-1 pt-0.5">
        <span>
          <strong className="text-[#0F2747] font-bold">{groupedProducts.length}</strong>{" "}
          {groupedProducts.length === 1 ? "item" : "items"} available nearby
        </span>
        <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200/70 text-[11px] font-semibold text-slate-600">
          <TrendingDown className="w-3.5 h-3.5 text-[#0B8E3B]" />
          <span>Lowest price first</span>
        </div>
      </div>

      {/* Feed Items (Blinkit-Style Decluttered Comparison Cards with Just-in-Time Skeletons) */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <FeedCardSkeleton key={i} />
          ))}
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
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {displayedProducts.map((group) => {
              const hasMultipleStores = group.listings.length > 1;
              const maxSavings = group.maxPrice - group.minPrice;
              const lowestPrice = Number(group.listings[0]?.price || 0);

              return (
                <div
                  key={group.masterProductId}
                  className="group bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs hover:border-slate-300 transition-all overflow-hidden flex flex-col"
                >
                  {/* Hero Packshot Image with Floating Badges */}
                  <div className="relative p-2.5 pb-1">
                    <ProductPackshotHero
                      src={group.imageUrl}
                      alt={group.name}
                      categoryIcon={group.categoryIcon}
                    />

                    {/* Floating Savings Tag */}
                    {hasMultipleStores && maxSavings > 0 && (
                      <div className="absolute top-4 left-4 pointer-events-none">
                        <span className="bg-emerald-50/95 backdrop-blur-xs border border-emerald-200/80 text-[#0B8E3B] text-[9.5px] font-bold px-1.5 py-0.5 rounded shadow-2xs">
                          Save up to £{maxSavings.toFixed(2)}
                        </span>
                      </div>
                    )}

                    {/* Floating Pack Size Tag */}
                    {group.packSize && (
                      <div className="absolute top-4 right-4 pointer-events-none">
                        <span className="bg-white/95 backdrop-blur-xs border border-slate-200/70 text-slate-500 text-[9.5px] font-medium px-1.5 py-0.5 rounded shadow-2xs">
                          {group.packSize}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Clean Product Metadata (Small, High-Signal Typography) */}
                  <div className="px-3 pt-1.5 pb-2">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 leading-tight truncate">
                      {group.brand}
                    </p>
                    <h3
                      className="text-xs sm:text-[13px] font-bold text-[#0F2747] leading-snug line-clamp-2 mt-0.5"
                      title={group.name}
                    >
                      {group.name}
                    </h3>
                  </div>

                  {/* Local Store Price Comparison Shelf (Single-Axis, Compact Rows) */}
                  <div className="p-2 pt-0 space-y-1.5 flex-1 flex flex-col justify-end">
                    {group.listings.map((listing, idx) => {
                      const isCheapest = idx === 0;
                      const priceDiff = idx > 0 ? Number(listing.price) - lowestPrice : 0;
                      const qtyInCart = getItemQuantity(listing.inventory_id);

                      return (
                        <div
                          key={listing.inventory_id}
                          className={`px-2.5 py-1.5 rounded-xl flex items-center justify-between gap-2 transition-all border ${
                            isCheapest
                              ? "bg-emerald-50/30 border-emerald-200/70 shadow-2xs"
                              : "bg-white border-slate-100 hover:border-slate-200/80"
                          }`}
                        >
                          {/* Store Logo & Name */}
                          <div className="min-w-0 flex items-center gap-2 flex-1">
                            {listing.store_logo_url ? (
                              <div className="w-5 h-5 rounded-md bg-white border border-slate-200/70 flex items-center justify-center flex-shrink-0 overflow-hidden shadow-2xs">
                                <img
                                  src={listing.store_logo_url}
                                  alt={listing.store_name}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            ) : (
                              <Store
                                className={`w-4 h-4 flex-shrink-0 ${
                                  isCheapest ? "text-[#0B8E3B]" : "text-slate-400"
                                }`}
                              />
                            )}
                            <div className="min-w-0 flex-1">
                              <span className="text-[11px] font-semibold text-[#0F2747] leading-tight truncate block">
                                {listing.store_name}
                              </span>
                              <span className="text-[9.5px] text-slate-400 font-normal block leading-tight mt-0.5">
                                {listing.distance_miles.toFixed(1)} mi away
                              </span>
                            </div>
                          </div>

                          {/* Price & Difference Badge */}
                          <div className="flex flex-col items-end justify-center flex-shrink-0 pl-1 text-right">
                            <span className="text-xs font-bold text-[#0F2747] leading-tight">
                              £{Number(listing.price).toFixed(2)}
                            </span>
                            {isCheapest ? (
                              <span className="text-[8.5px] font-bold text-[#0B8E3B] bg-emerald-100/70 px-1 py-0.5 rounded mt-0.5 leading-none">
                                Lowest
                              </span>
                            ) : priceDiff > 0 ? (
                              <span className="text-[9px] font-medium text-slate-400 mt-0.5 leading-none">
                                +£{priceDiff.toFixed(2)}
                              </span>
                            ) : null}
                          </div>

                          {/* Basket Stepper or Add Button */}
                          <div className="flex-shrink-0">
                            {qtyInCart > 0 ? (
                              <div className="flex items-center gap-0.5 h-6 bg-[#0B8E3B] text-white rounded-lg px-1 shadow-2xs">
                                <button
                                  onClick={() =>
                                    updateQuantity(listing.inventory_id, qtyInCart - 1)
                                  }
                                  className="p-0.5 hover:bg-[#087531] rounded active:scale-90 transition-transform cursor-pointer"
                                  aria-label="Decrease quantity"
                                >
                                  <Minus className="w-2.5 h-2.5" />
                                </button>
                                <span className="text-[11px] font-bold px-1 min-w-[12px] text-center">
                                  {qtyInCart}
                                </span>
                                <button
                                  onClick={() =>
                                    updateQuantity(listing.inventory_id, qtyInCart + 1)
                                  }
                                  className="p-0.5 hover:bg-[#087531] rounded active:scale-90 transition-transform cursor-pointer"
                                  aria-label="Increase quantity"
                                >
                                  <Plus className="w-2.5 h-2.5" />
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
                                    imageUrl: group.imageUrl || listing.image_url || null,
                                    storeId: listing.store_id,
                                    storeName: listing.store_name,
                                    storeAddress: listing.store_address,
                                    storeLogoUrl: listing.store_logo_url || null,
                                    distanceMiles: listing.distance_miles,
                                  })
                                }
                                className={`h-6 px-2.5 rounded-lg font-semibold text-[11px] transition-all active:scale-95 flex items-center gap-1 shadow-2xs cursor-pointer ${
                                  isCheapest
                                    ? "bg-[#0B8E3B] hover:bg-[#087531] text-white"
                                    : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                                }`}
                              >
                                <Plus className="w-2.5 h-2.5" />
                                <span>Add</span>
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

          {/* Progressive Just-in-Time Lazy-Loading Sentinel */}
          {visibleCount < groupedProducts.length && (
            <div ref={loadMoreRef} className="py-6 text-center space-y-2">
              <Loader2 className="w-5 h-5 animate-spin text-[#0B8E3B] mx-auto" />
              <p className="text-xs text-slate-400 font-medium">
                Showing {displayedProducts.length} of {groupedProducts.length} items nearby...
              </p>
            </div>
          )}
        </div>
      )}

      {/* Floating Bottom Basket Bar for Mobile (Subtle White Pill with Black Typography) */}
      {totalItemCount > 0 && (
        <div className="fixed bottom-[72px] left-3 right-3 sm:hidden z-40 animate-in slide-in-from-bottom duration-200">
          <button
            onClick={() => setIsCartOpen(true)}
            className="w-full bg-white/95 backdrop-blur-md text-slate-900 py-2 px-3 rounded-2xl shadow-lg shadow-slate-900/10 flex items-center justify-between border border-slate-200/90 active:scale-98 transition-all cursor-pointer"
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-emerald-50 text-[#0B8E3B] flex items-center justify-center flex-shrink-0 border border-emerald-100/80">
                <ShoppingBag className="w-3.5 h-3.5" />
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-900 min-w-0 truncate">
                <span className="font-bold text-slate-900">
                  {totalItemCount} {totalItemCount === 1 ? "item" : "items"}
                </span>
                <span className="text-slate-300">·</span>
                <span className="font-extrabold text-slate-900">
                  £{grandTotal.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1 text-xs font-bold text-slate-900 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-xl border border-slate-200/80 flex-shrink-0 transition-colors">
              <span>View Basket</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#0B8E3B]" />
            </div>
          </button>
        </div>
      )}
    </div>
  );
}
