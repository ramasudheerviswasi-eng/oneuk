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
  ChevronDown,
} from "lucide-react";
import { StoreInfoModal, StoreInfoModalData } from "./StoreInfoModal";
import { ProductDetailsModal } from "./ProductDetailsModal";

export interface NearbyProductRow {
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

export interface GroupedComparisonProduct {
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

// Calculate clean UK grocery unit pricing matching quick-commerce reference standard
function formatUnitPrice(price: number, packSize?: string): string {
  if (!packSize) return "";
  const trimmed = packSize.trim();

  // Volume: "2L", "2 L", "1.5L", "500ml", "750 ml", "1 litre"
  const volMatch = trimmed.match(/^([\d.]+)\s*(l|litre|litres|ml)\b/i);
  if (volMatch) {
    const val = parseFloat(volMatch[1]);
    const unit = volMatch[2].toLowerCase();
    if (unit.startsWith("l") && val > 0) {
      return `${trimmed} · £${(price / val).toFixed(2)}/l`;
    }
    if (unit === "ml" && val > 0) {
      return `${trimmed} · £${((price / val) * 100).toFixed(2)}/100ml`;
    }
  }

  // Weight: "800g", "1kg", "1.5 kg", "250 g", "500g"
  const weightMatch = trimmed.match(/^([\d.]+)\s*(kg|kilo|kilos|g|gram|grams)\b/i);
  if (weightMatch) {
    const val = parseFloat(weightMatch[1]);
    const unit = weightMatch[2].toLowerCase();
    if (unit.startsWith("kg") && val > 0) {
      return `${trimmed} · £${(price / val).toFixed(2)}/kg`;
    }
    if (unit.startsWith("g") && val > 0) {
      return `${trimmed} · £${((price / val) * 100).toFixed(2)}/100g`;
    }
  }

  // Count / Pack: "1pcs", "12pcs", "6 pack", "4pk", "12 pk", "4 rolls", "6 cans"
  const countMatch = trimmed.match(/^([\d.]+)\s*(pcs|pieces|pack|pk|rolls|bottles|cans)\b/i);
  if (countMatch) {
    const val = parseFloat(countMatch[1]);
    if (val > 0) {
      return `${trimmed} · £${(price / val).toFixed(2)}/each`;
    }
  }

  return trimmed;
}

export function ProductComparisonFeed() {
  const { location, radiusMiles, setRadiusMiles, setManualPostcode } = useLocation();
  const { totalItemCount, grandTotal, setIsCartOpen, addItem, updateQuantity, getItemQuantity } = useCart();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [rawProducts, setRawProducts] = useState<NearbyProductRow[]>([]);
  const [selectedStoreForModal, setSelectedStoreForModal] = useState<StoreInfoModalData | null>(null);
  const [selectedProductForDetails, setSelectedProductForDetails] = useState<GroupedComparisonProduct | null>(null);

  // Progressive Lazy-Loading Batching (Just-in-Time Rendering)
  const BATCH_SIZE = 10;
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  // Reset pagination batch when search or category filter changes
  useEffect(() => {
    setVisibleCount(BATCH_SIZE);
  }, [searchTerm, selectedCategory]);

  // Visual Category Action Tiles (Strict Single-Word Labels - Zero Truncation)
  const categoryTiles = [
    { label: "All", icon: ShoppingBag, categoryMatch: "All" },
    { label: "Dairy", icon: Milk, categoryMatch: "Dairy & Eggs" },
    { label: "Fresh", icon: Apple, categoryMatch: "Fresh Produce" },
    { label: "Bakery", icon: Wheat, categoryMatch: "Bakery" },
    { label: "Drinks", icon: Coffee, categoryMatch: "Drinks" },
    { label: "Pantry", icon: Package, categoryMatch: "Pantry" },
    { label: "Snacks", icon: Cookie, categoryMatch: "Snacks" },
    { label: "Home", icon: Sparkles, categoryMatch: "Household" },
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
    <div className="flex-1 flex flex-col w-full">
      {/* Top Forest Green (#073B2E) Area: Search Bar & Hero Promo */}
      <div className="w-full max-w-5xl mx-auto px-3 sm:px-4 pt-3 sm:pt-4 pb-4 sm:pb-5 space-y-3 sm:space-y-4">
        {/* Search Bar with Embedded Dark Green Button & Gold Icon matching reference */}
        <div className="relative flex items-center h-12 sm:h-13 w-full bg-white rounded-full pl-4 pr-1.5 shadow-md transition-all focus-within:ring-2 focus-within:ring-[#C5A059]">
          <Search className="w-4 h-4 text-slate-400 flex-shrink-0 mr-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search for a product..."
            className="flex-1 bg-transparent text-xs sm:text-sm text-[#073B2E] placeholder:text-slate-400 font-medium focus:outline-none min-w-0"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className="p-1 mr-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          {/* Embedded dark green button with gold search icon matching reference */}
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#073B2E] text-[#C5A059] flex items-center justify-center flex-shrink-0 shadow-xs cursor-default">
            <Search className="w-4 h-4 text-[#C5A059] stroke-[2.5]" />
          </div>
        </div>

        {/* Hero Promotional Banner matching reference */}
        {!searchTerm && (
          <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#C5A059]/70 bg-gradient-to-r from-[#05281E] via-[#073B2E] to-[#0A4D3B] p-4 sm:p-5 text-white shadow-lg flex items-center justify-between gap-3">
            <div className="space-y-1 sm:space-y-1.5 max-w-[210px] sm:max-w-xs z-10 flex-shrink-0">
              <h2 className="text-xl sm:text-2xl font-black text-white leading-tight tracking-tight">
                Shop Local<br />Save More
              </h2>
              <p className="text-xs sm:text-sm text-white/80 leading-snug font-medium">
                Compare prices at nearby independent shops.
              </p>
            </div>

            {/* Rustic Harvest Basket Illustration */}
            <div className="w-28 h-20 sm:w-36 sm:h-24 md:w-44 md:h-28 relative flex-shrink-0 flex items-center justify-end">
              <img
                src="/brand/grocery-basket-hero.jpg"
                alt="Shop Local Save More"
                className="max-h-full max-w-full object-contain drop-shadow-md rounded-lg"
                loading="eager"
              />
            </div>
          </div>
        )}
      </div>

      {/* Pure White Body Container with Curved Top Corners directly below Hero Card */}
      <div className="w-full flex-1 bg-white rounded-t-[32px] sm:rounded-t-[36px] shadow-2xl pt-4 sm:pt-5 px-3 sm:px-4 pb-24 md:pb-12">
        <div className="max-w-5xl mx-auto space-y-4">

        {/* Quick Action Feature Highlights Matching Mockup */}
        <div className="grid grid-cols-4 gap-2 pt-1 pb-1">
          <div className="bg-emerald-50/70 border border-emerald-100/80 rounded-2xl p-2 sm:p-2.5 flex flex-col items-center justify-center text-center gap-1 shadow-2xs">
            <div className="w-8 h-8 rounded-full bg-white border border-emerald-200/60 flex items-center justify-center text-[#073B2E] shadow-2xs">
              <Store className="w-4 h-4" />
            </div>
            <span className="text-[10px] sm:text-xs font-bold text-slate-800 leading-tight">
              Local Shops
            </span>
          </div>

          <div className="bg-emerald-50/70 border border-emerald-100/80 rounded-2xl p-2 sm:p-2.5 flex flex-col items-center justify-center text-center gap-1 shadow-2xs">
            <div className="w-8 h-8 rounded-full bg-white border border-emerald-200/60 flex items-center justify-center text-[#073B2E] shadow-2xs">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <span className="text-[10px] sm:text-xs font-bold text-slate-800 leading-tight">
              Same-Day Pickup
            </span>
          </div>

          <div className="bg-emerald-50/70 border border-emerald-100/80 rounded-2xl p-2 sm:p-2.5 flex flex-col items-center justify-center text-center gap-1 shadow-2xs">
            <div className="w-8 h-8 rounded-full bg-white border border-emerald-200/60 flex items-center justify-center text-[#073B2E] shadow-2xs">
              <Tag className="w-4 h-4" />
            </div>
            <span className="text-[10px] sm:text-xs font-bold text-slate-800 leading-tight">
              Great Deals
            </span>
          </div>

          <div className="bg-emerald-50/70 border border-emerald-100/80 rounded-2xl p-2 sm:p-2.5 flex flex-col items-center justify-center text-center gap-1 shadow-2xs">
            <div className="w-8 h-8 rounded-full bg-white border border-emerald-200/60 flex items-center justify-center text-[#073B2E] shadow-2xs">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <span className="text-[10px] sm:text-xs font-bold text-slate-800 leading-tight">
              No Delivery Fee
            </span>
          </div>
        </div>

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

      {/* Feed Items (Compact Quick-Commerce Vertical Cards) */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-3.5">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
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
              className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#073B2E] text-xs font-bold border border-emerald-200/80 transition-all active:scale-95 cursor-pointer flex items-center gap-1"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>London (SW1A)</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-3.5">
            {displayedProducts.map((group) => {
              const hasMultipleStores = group.listings.length > 1;
              const maxSavings = group.maxPrice - group.minPrice;
              const lowestPrice = Number(group.listings[0]?.price || 0);
              const cheapestListing = group.listings[0];
              const cheapestQty = cheapestListing ? getItemQuantity(cheapestListing.inventory_id) : 0;
              const unitPriceText = formatUnitPrice(lowestPrice, group.packSize);

              return (
                <div
                  key={group.masterProductId}
                  onClick={() => setSelectedProductForDetails(group)}
                  className="group/card bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md hover:border-slate-300 transition-all flex flex-col overflow-hidden relative cursor-pointer"
                >
                  {/* Top Packshot Image Container with floating action button (Full-Bleed Canvas) */}
                  <div className="relative w-full aspect-square bg-[#F8FAFC] overflow-hidden group-hover/card:bg-slate-50 transition-colors">
                    {/* Product Image Packshot - Full-Bleed Edge-to-Edge */}
                    {group.imageUrl ? (
                      <img
                        src={group.imageUrl}
                        alt={group.name}
                        className="w-full h-full object-cover group-hover/card:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-slate-50 text-[#073B2E]/40 group-hover/card:scale-105 transition-transform duration-200">
                        {getCategoryIcon(group.categoryIcon || "package", "w-10 h-10")}
                      </div>
                    )}

                    {/* Floating Circular Add Button in Bottom-Right */}
                    {cheapestListing && (
                      <div
                        className="absolute bottom-2 right-2 z-20"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {cheapestQty > 0 ? (
                          <div className="flex items-center gap-1 h-7 sm:h-8 bg-[#073B2E] text-white rounded-full px-1.5 shadow-md border border-[#073B2E] active:scale-95 transition-all">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                updateQuantity(cheapestListing.inventory_id, cheapestQty - 1);
                              }}
                              className="w-5 h-5 rounded-full hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer active:scale-90"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3 h-3 text-white" />
                            </button>
                            <span className="text-xs font-black min-w-[14px] text-center text-white">
                              {cheapestQty}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                updateQuantity(cheapestListing.inventory_id, cheapestQty + 1);
                              }}
                              className="w-5 h-5 rounded-full hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer active:scale-90"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3 h-3 text-white" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              addItem({
                                inventoryId: cheapestListing.inventory_id,
                                masterProductId: cheapestListing.master_product_id,
                                name: cheapestListing.product_name,
                                brand: cheapestListing.product_brand,
                                packSize: cheapestListing.pack_size,
                                price: Number(cheapestListing.price),
                                categoryIcon: cheapestListing.category_icon || "package",
                                imageUrl: group.imageUrl || cheapestListing.image_url || null,
                                storeId: cheapestListing.store_id,
                                storeName: cheapestListing.store_name,
                                storeAddress: cheapestListing.store_address,
                                storeLogoUrl: cheapestListing.store_logo_url || null,
                                distanceMiles: cheapestListing.distance_miles,
                              });
                            }}
                            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-md flex items-center justify-center active:scale-90 transition-all cursor-pointer"
                            aria-label="Add to basket"
                          >
                            <Plus className="w-4 h-4 text-white stroke-[2.5]" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Details Section */}
                  <div className="p-2.5 sm:p-3 flex flex-col flex-1 justify-between gap-1.5">
                    {/* Product Name (clamped to 2 lines with consistent min-height) */}
                    <div>
                      <h3
                        className="text-xs sm:text-[13px] font-bold text-slate-900 leading-snug line-clamp-2 min-h-[32px] sm:min-h-[36px] group-hover/card:text-[#073B2E] transition-colors"
                        title={group.name}
                      >
                        {group.name}
                      </h3>
                    </div>

                    {/* Price & Unit Price Section - Clean Bold Price Only */}
                    <div className="space-y-0.5">
                      <span className="text-sm sm:text-base font-black text-[#073B2E] leading-none block">
                        £{lowestPrice.toFixed(2)}
                      </span>

                      {unitPriceText ? (
                        <p className="text-[10px] sm:text-[11px] text-slate-400 font-medium truncate leading-tight">
                          {unitPriceText}
                        </p>
                      ) : cheapestListing ? (
                        <p className="text-[10px] sm:text-[11px] text-slate-400 font-medium truncate leading-tight">
                          {cheapestListing.store_name}
                        </p>
                      ) : null}
                    </div>

                    {/* Multi-Store Comparison Footer Indicator */}
                    <div className="pt-1.5 border-t border-slate-100/90 mt-auto">
                      {hasMultipleStores ? (
                        <div className="flex items-center justify-between text-[10.5px] font-bold text-[#073B2E]">
                          <span className="flex items-center gap-1 truncate">
                            <Store className="w-3 h-3 text-[#073B2E] flex-shrink-0" />
                            <span className="truncate">Compare {group.listings.length} stores</span>
                          </span>
                          <span className="text-[10px] text-[#073B2E] font-extrabold flex-shrink-0 pl-1">
                            View &rarr;
                          </span>
                        </div>
                      ) : cheapestListing ? (
                        <div className="flex items-center gap-1 text-[10px] text-slate-400 truncate font-medium">
                          <Store className="w-2.5 h-2.5 flex-shrink-0 text-slate-400" />
                          <span className="truncate">{cheapestListing.store_name}</span>
                          <span className="flex-shrink-0">· {cheapestListing.distance_miles.toFixed(1)} mi</span>
                        </div>
                      ) : null}
                    </div>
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
        </div>
      </div>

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

      {/* Screen 4: Product Details Bottom Sheet */}
      <ProductDetailsModal
        product={selectedProductForDetails}
        isOpen={!!selectedProductForDetails}
        onClose={() => setSelectedProductForDetails(null)}
        onOpenStoreModal={handleOpenStoreModal}
      />
    </div>
  );
}
