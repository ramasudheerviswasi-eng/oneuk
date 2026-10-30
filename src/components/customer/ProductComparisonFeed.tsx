"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { useLocation } from "@/context/LocationContext";
import { useCart } from "@/context/CartContext";
import { createClient } from "@/lib/supabase/client";
import { getCategoryIcon } from "@/lib/icons";
import { isUkPostcodePattern } from "@/lib/geo";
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
  MapPin,
  Coffee,
  Sparkles,
  Cookie,
  ShieldCheck,
  Info,
} from "lucide-react";
import { StoreInfoModal, StoreInfoModalData } from "./StoreInfoModal";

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
  const { location, radiusMiles, setRadiusMiles, setManualPostcode } = useLocation();
  const { totalItemCount, grandTotal, setIsCartOpen, addItem, updateQuantity, getItemQuantity } = useCart();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [rawProducts, setRawProducts] = useState<NearbyProductRow[]>([]);
  const [selectedStoreForModal, setSelectedStoreForModal] = useState<StoreInfoModalData | null>(null);

  // Progressive Lazy-Loading Batching (Just-in-Time Rendering)
  const BATCH_SIZE = 6;
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  // Reset pagination batch when search or category filter changes
  useEffect(() => {
    setVisibleCount(BATCH_SIZE);
  }, [searchTerm, selectedCategory]);

  // Visual Category Action Tiles (Matching Screen 2 Reference)
  const categoryTiles = [
    { label: "All", icon: ShoppingBag, categoryMatch: "All" },
    { label: "Dairy & Eggs", icon: Milk, categoryMatch: "Dairy & Eggs" },
    { label: "Fresh Food", icon: Apple, categoryMatch: "Fresh Produce" },
    { label: "Bakery", icon: Wheat, categoryMatch: "Bakery" },
    { label: "Drinks", icon: Coffee, categoryMatch: "Drinks" },
    { label: "Pantry", icon: Package, categoryMatch: "Pantry" },
    { label: "Snacks", icon: Cookie, categoryMatch: "Snacks" },
    { label: "Household", icon: Sparkles, categoryMatch: "Household" },
  ];

  // Helper to open Store Info modal and JIT-fetch store phone
  const handleOpenStoreModal = async (listing: NearbyProductRow) => {
    const initialData: StoreInfoModalData = {
      id: listing.store_id,
      name: listing.store_name,
      address: listing.store_address,
      logoUrl: listing.store_logo_url,
      distanceMiles: listing.distance_miles,
    };
    setSelectedStoreForModal(initialData);

    try {
      const supabase = createClient();
      const { data } = await supabase
        .from("stores")
        .select("phone, address_line1, city, postcode")
        .eq("id", listing.store_id)
        .maybeSingle();

      if (data) {
        setSelectedStoreForModal((prev) =>
          prev && prev.id === listing.store_id
            ? {
                ...prev,
                phone: data.phone || undefined,
                address: `${data.address_line1}, ${data.postcode}`,
              }
            : prev
        );
      }
    } catch (err) {
      console.warn("Could not fetch store phone:", err);
    }
  };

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
        const rowCat = (row.category || "").toLowerCase();
        const selCat = selectedCategory.toLowerCase();
        const isDirectMatch = rowCat === selCat;
        const isProduceMatch =
          (selCat.includes("produce") || selCat.includes("fruit") || selCat.includes("fresh")) &&
          (rowCat.includes("produce") || rowCat.includes("fruit") || rowCat.includes("fresh"));
        const isDrinkMatch = selCat.includes("drink") && (rowCat.includes("drink") || rowCat.includes("beverage"));
        const isBakeryMatch = selCat.includes("bakery") && (rowCat.includes("bakery") || rowCat.includes("bread"));
        const isSnackMatch = selCat.includes("snack") && (rowCat.includes("snack") || rowCat.includes("crisp") || rowCat.includes("sweet"));
        const isHouseholdMatch = selCat.includes("household") && (rowCat.includes("household") || rowCat.includes("cleaning"));

        if (!isDirectMatch && !isProduceMatch && !isDrinkMatch && !isBakeryMatch && !isSnackMatch && !isHouseholdMatch) {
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
      {/* Search Bar with Forest Green Focus Ring */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-[50%] pointer-events-none" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search milk, bread, eggs, apples, Lurpak..."
          className="w-full h-11 bg-white rounded-2xl border border-slate-200/90 pl-10 pr-10 text-xs sm:text-sm text-[#073B2E] placeholder:text-slate-400 shadow-2xs hover:border-slate-300 focus:outline-none focus:border-[#073B2E] focus:ring-4 focus:ring-[#073B2E]/10 transition-all font-medium"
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

      {/* Screen 2 Hero Promotional Banner */}
      {!searchTerm && (
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#063226] via-[#0A4D3C] to-[#04241B] p-4 sm:p-5 text-white shadow-xs border border-[#C5A059]/30">
          <div className="relative flex items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-[280px] sm:max-w-md">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#C5A059]/20 border border-[#C5A059]/40 text-[#E8D3A2] text-[10px] font-extrabold tracking-wide uppercase">
                <ShieldCheck className="w-3 h-3 text-[#C5A059]" />
                OneUK Price Match
              </span>
              <h2 className="text-base sm:text-xl font-black text-white leading-tight tracking-tight">
                Shop Local, Save More
              </h2>
              <p className="text-xs text-white/80 leading-relaxed font-medium">
                Compare real live prices across nearby independent shops and collect fresh groceries.
              </p>
            </div>

            {/* Visual Grocery Basket Badge */}
            <div className="hidden xs:flex flex-col items-center justify-center w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white/10 border border-[#C5A059]/30 p-2 flex-shrink-0 shadow-inner">
              <ShoppingBag className="w-8 h-8 sm:w-10 sm:h-10 text-[#C5A059] mb-1 drop-shadow-sm" />
              <span className="text-[9px] font-extrabold text-[#E8D3A2] tracking-wider uppercase text-center leading-tight">
                Best Prices
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Screen 2 Visual Category Action Tiles */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Browse Categories
          </span>
          {selectedCategory !== "All" && (
            <button
              type="button"
              onClick={() => setSelectedCategory("All")}
              className="text-[11px] font-bold text-[#073B2E] hover:underline cursor-pointer"
            >
              Reset to All
            </button>
          )}
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
          {categoryTiles.map((tile) => {
            const Icon = tile.icon;
            const isActive =
              selectedCategory === tile.categoryMatch ||
              (tile.categoryMatch === "Fresh Produce" && selectedCategory === "Fruits & Veg");

            return (
              <button
                key={tile.label}
                type="button"
                onClick={() => setSelectedCategory(tile.categoryMatch)}
                className={`flex flex-col items-center justify-center py-2.5 px-1.5 rounded-2xl transition-all active:scale-95 cursor-pointer border ${
                  isActive
                    ? "bg-[#073B2E] text-white border-[#073B2E] shadow-xs"
                    : "bg-white text-slate-700 border-slate-200/80 hover:bg-[#F3F5F3] hover:border-slate-300 shadow-2xs"
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center mb-1.5 transition-colors ${
                    isActive
                      ? "bg-white/15 text-[#C5A059]"
                      : "bg-[#F3F5F3] text-[#073B2E]"
                  }`}
                >
                  <Icon className="w-4 h-4 stroke-[2.2]" />
                </div>
                <span className="text-[11px] font-bold tracking-tight text-center truncate max-w-full leading-none">
                  {tile.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Feed Status Summary */}
      <div className="flex items-center justify-between text-xs text-slate-500 px-1 pt-1">
        <span>
          <strong className="text-[#073B2E] font-bold">{groupedProducts.length}</strong>{" "}
          {groupedProducts.length === 1 ? "item" : "items"} available nearby
        </span>
        <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E8F5E9] border border-emerald-200/80 text-[11px] font-bold text-[#073B2E]">
          <TrendingDown className="w-3.5 h-3.5 text-[#073B2E]" />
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
        <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-8 text-center space-y-3">
          <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center mx-auto">
            <Tag className="w-5 h-5 text-slate-400" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-[#0F2747]">
              No matching items found in this radius
            </h3>
            <p className="text-[11px] text-slate-500 max-w-sm mx-auto mt-1">
              Currently searching within {radiusMiles} miles of {location?.label || location?.postcode || "your location"}.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-all active:scale-95 cursor-pointer"
              >
                Clear search filter
              </button>
            )}
            {radiusMiles < 10 && (
              <button
                type="button"
                onClick={() => setRadiusMiles(10)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-all active:scale-95 cursor-pointer"
              >
                Expand radius to 10 mi
              </button>
            )}
            <button
              type="button"
              onClick={() => setManualPostcode("SW1A 1AA")}
              className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#0B8E3B] text-xs font-bold border border-emerald-200/80 transition-all active:scale-95 cursor-pointer flex items-center gap-1"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>London Pilot (SW1A)</span>
            </button>
            <button
              type="button"
              onClick={() => setManualPostcode("M1 1AE")}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200/80 transition-all active:scale-95 cursor-pointer flex items-center gap-1"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Manchester Pilot (M1)</span>
            </button>
          </div>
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
                              ? "bg-[#E8F5E9]/50 border-emerald-200/80 shadow-2xs"
                              : "bg-white border-slate-100 hover:border-slate-200/80"
                          }`}
                        >
                          {/* Store Logo & Name (Clickable -> Opens Screen 7 Store Info Sheet) */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenStoreModal(listing);
                            }}
                            className="min-w-0 flex items-center gap-2 flex-1 text-left cursor-pointer group/store"
                            title={`View details for ${listing.store_name}`}
                          >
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
                                  isCheapest ? "text-[#073B2E]" : "text-slate-400"
                                }`}
                              />
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1">
                                <span className="text-[11px] font-bold text-[#073B2E] group-hover/store:underline leading-tight truncate block">
                                  {listing.store_name}
                                </span>
                                <Info className="w-2.5 h-2.5 text-slate-400 opacity-60 group-hover/store:opacity-100 flex-shrink-0" />
                              </div>
                              <span className="text-[9.5px] text-slate-400 font-normal block leading-tight mt-0.5">
                                {listing.distance_miles.toFixed(1)} mi away
                              </span>
                            </div>
                          </button>

                          {/* Price & Difference Badge */}
                          <div className="flex flex-col items-end justify-center flex-shrink-0 pl-1 text-right">
                            <span className="text-xs font-bold text-[#073B2E] leading-tight">
                              £{Number(listing.price).toFixed(2)}
                            </span>
                            {isCheapest ? (
                              <span className="text-[8.5px] font-extrabold text-[#073B2E] bg-[#E8F5E9] border border-emerald-200/80 px-1.5 py-0.5 rounded mt-0.5 leading-none">
                                Best Price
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
                              <div className="flex items-center gap-0.5 h-6 bg-[#073B2E] text-white rounded-lg px-1 shadow-2xs">
                                <button
                                  onClick={() =>
                                    updateQuantity(listing.inventory_id, qtyInCart - 1)
                                  }
                                  className="p-0.5 hover:bg-[#052C22] rounded active:scale-90 transition-transform cursor-pointer"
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
                                  className="p-0.5 hover:bg-[#052C22] rounded active:scale-90 transition-transform cursor-pointer"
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
                                    ? "bg-[#073B2E] hover:bg-[#052C22] text-white"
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
              <Loader2 className="w-5 h-5 animate-spin text-[#073B2E] mx-auto" />
              <p className="text-xs text-slate-400 font-medium">
                Showing {displayedProducts.length} of {groupedProducts.length} items nearby...
              </p>
            </div>
          )}
        </div>
      )}

      {/* Floating Bottom Basket Bar for Mobile (Subtle White Pill with Forest Green Accents) */}
      {totalItemCount > 0 && (
        <div className="fixed bottom-[72px] left-3 right-3 sm:hidden z-40 animate-in slide-in-from-bottom duration-200">
          <button
            onClick={() => setIsCartOpen(true)}
            className="w-full bg-white/95 backdrop-blur-md text-slate-900 py-2.5 px-3.5 rounded-2xl shadow-lg shadow-slate-900/10 flex items-center justify-between border border-slate-200/90 active:scale-98 transition-all cursor-pointer"
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-[#E8F5E9] text-[#073B2E] flex items-center justify-center flex-shrink-0 border border-emerald-200/80">
                <ShoppingBag className="w-3.5 h-3.5 text-[#073B2E]" />
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-900 min-w-0 truncate">
                <span className="font-bold text-slate-900">
                  {totalItemCount} {totalItemCount === 1 ? "item" : "items"}
                </span>
                <span className="text-slate-300">·</span>
                <span className="font-extrabold text-[#073B2E]">
                  £{grandTotal.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1 text-xs font-bold text-white bg-[#073B2E] hover:bg-[#052C22] px-3 py-1 rounded-xl shadow-2xs flex-shrink-0 transition-colors">
              <span>View Basket</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#C5A059]" />
            </div>
          </button>
        </div>
      )}

      {/* Screen 7: Store Information Bottom Sheet */}
      <StoreInfoModal
        isOpen={!!selectedStoreForModal}
        onClose={() => setSelectedStoreForModal(null)}
        store={selectedStoreForModal}
      />
    </div>
  );
}
