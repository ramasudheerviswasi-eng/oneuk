"use client";

import React from "react";
import { useCart } from "@/context/CartContext";
import {
  X,
  ArrowLeft,
  Store,
  Plus,
  Minus,
  CheckCircle2,
  Share2,
  Info,
  ShoppingBag,
  ExternalLink,
} from "lucide-react";
import type { GroupedComparisonProduct, NearbyProductRow } from "./ProductComparisonFeed";

interface ProductDetailsModalProps {
  product: GroupedComparisonProduct | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenStoreModal?: (store: NearbyProductRow) => void;
}

export function ProductDetailsModal({
  product,
  isOpen,
  onClose,
  onOpenStoreModal,
}: ProductDetailsModalProps) {
  const { addItem, updateQuantity, getItemQuantity } = useCart();

  if (!isOpen || !product) return null;

  const cheapestListing = product.listings[0];
  const lowestPrice = Number(cheapestListing?.price || 0);
  const cheapestQtyInCart = cheapestListing ? getItemQuantity(cheapestListing.inventory_id) : 0;
  const hasMultipleStores = product.listings.length > 1;
  const maxSavings = product.maxPrice - product.minPrice;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex items-end sm:items-center justify-center p-0 sm:p-4">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200 cursor-pointer"
        aria-hidden="true"
      />

      {/* Modal / Bottom Sheet Container */}
      <div className="relative z-10 bg-[#073B2E] w-full sm:max-w-md rounded-t-xl sm:rounded-2xl shadow-2xl flex flex-col max-h-[92vh] sm:max-h-[88vh] overflow-hidden animate-in slide-in-from-bottom sm:zoom-in-95 duration-200">
        
        {/* Top Heading Area: Forest Green (#073B2E) - Sleek compact single line */}
        <div className="px-3.5 py-2.5 sm:px-4 sm:py-2.5 flex items-center justify-between text-white flex-shrink-0 bg-[#073B2E]">
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors active:scale-95 cursor-pointer text-white"
              aria-label="Back"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-white" />
            </button>
            <span className="text-xs sm:text-sm font-bold text-white truncate leading-none">
              Product Details
            </span>
          </div>

          <div className="w-7 h-7" />
        </div>

        {/* Main Body Content */}
        <div className="flex-1 bg-white overflow-y-auto p-4 sm:p-5 space-y-5 text-slate-800">
          
          {/* Packshot Image Hero */}
          <div className="relative w-full aspect-square max-h-56 bg-[#F9FAF7] rounded-2xl border border-slate-100 p-4 flex items-center justify-center overflow-hidden">
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.name}
                className="w-full h-full object-contain drop-shadow-xs"
              />
            ) : (
              <ShoppingBag className="w-16 h-16 text-[#073B2E]" />
            )}

            {hasMultipleStores && maxSavings > 0 && (
              <span className="absolute top-3 left-3 bg-[#E8F5E9] text-[#073B2E] text-[10px] font-black px-2 py-0.5 rounded-full border border-emerald-200/80 shadow-2xs">
                Save up to £{maxSavings.toFixed(2)}
              </span>
            )}
          </div>

          {/* Product Header & Lowest Price */}
          <div className="space-y-3">
            <div>
              {product.brand && (
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {product.brand}
                </p>
              )}
              <h1 className="text-xl font-black text-slate-900 leading-tight">
                {product.name}
              </h1>
              {product.packSize && (
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  {product.packSize}
                </p>
              )}
            </div>

            {/* Price & Quantity Stepper Pill Row Matching Reference Screen 4 */}
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-[#073B2E]">
                  £{lowestPrice.toFixed(2)}
                </span>
                <span className="text-[10px] font-extrabold text-[#073B2E] bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full">
                  Best Price
                </span>
              </div>

              {cheapestListing && (
                <div className="flex items-center gap-1.5 h-8 bg-emerald-50/90 border border-emerald-200/70 text-[#073B2E] rounded-full px-2 shadow-2xs">
                  <button
                    type="button"
                    onClick={() => {
                      if (cheapestQtyInCart > 0) {
                        updateQuantity(cheapestListing.inventory_id, cheapestQtyInCart - 1);
                      }
                    }}
                    className="w-5 h-5 rounded-full hover:bg-emerald-100 flex items-center justify-center active:scale-90 transition-transform cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3 h-3 text-[#073B2E]" />
                  </button>
                  <span className="text-xs font-black min-w-[16px] text-center text-[#073B2E]">
                    {cheapestQtyInCart > 0 ? cheapestQtyInCart : 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (cheapestQtyInCart === 0) {
                        addItem({
                          inventoryId: cheapestListing.inventory_id,
                          masterProductId: cheapestListing.master_product_id,
                          name: cheapestListing.product_name,
                          brand: cheapestListing.product_brand,
                          packSize: cheapestListing.pack_size,
                          price: Number(cheapestListing.price),
                          categoryIcon: cheapestListing.category_icon || "package",
                          imageUrl: product.imageUrl || cheapestListing.image_url || null,
                          storeId: cheapestListing.store_id,
                          storeName: cheapestListing.store_name,
                          storeAddress: cheapestListing.store_address,
                          storeLogoUrl: cheapestListing.store_logo_url || null,
                          distanceMiles: cheapestListing.distance_miles,
                        });
                      } else {
                        updateQuantity(cheapestListing.inventory_id, cheapestQtyInCart + 1);
                      }
                    }}
                    className="w-5 h-5 rounded-full hover:bg-emerald-100 flex items-center justify-center active:scale-90 transition-transform cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3 h-3 text-[#073B2E]" />
                  </button>
                </div>
              )}
            </div>

            {/* "Available at" Store Card Matching Reference Screen 4 */}
            {cheapestListing && (
              <div className="pt-1">
                <span className="text-[11px] font-bold text-slate-500 block mb-1.5">
                  Available at
                </span>
                <button
                  type="button"
                  onClick={() => onOpenStoreModal && onOpenStoreModal(cheapestListing)}
                  className="w-full p-3 bg-white rounded-2xl border border-slate-200/80 hover:border-slate-300 transition-all flex items-center justify-between gap-3 text-left shadow-2xs group/store cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center flex-shrink-0 text-[#073B2E]">
                      <Store className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs sm:text-sm font-bold text-slate-900 group-hover/store:text-[#073B2E] truncate block">
                        {cheapestListing.store_name}
                      </span>
                      <span className="text-[11px] text-slate-500 block">
                        {cheapestListing.distance_miles.toFixed(1)} mi · Pickup Today
                      </span>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-400 group-hover/store:text-[#073B2E] flex-shrink-0" />
                </button>
              </div>
            )}
          </div>

          {/* Product Information Card (Matching Reference Screen 4) */}
          <div className="p-4 rounded-2xl bg-[#F9FAF7] border border-slate-200/80 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Product Information
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between py-1 border-b border-slate-200/60">
                <span className="text-slate-500 font-medium">Brand</span>
                <span className="font-bold text-slate-800">{product.brand || "Standard UK"}</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-200/60">
                <span className="text-slate-500 font-medium">Category</span>
                <span className="font-bold text-slate-800">{product.categoryIcon || "Groceries"}</span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-500 font-medium">Availability</span>
                <span className="inline-flex items-center gap-1 font-bold text-[#073B2E]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>In Stock Nearby</span>
                </span>
              </div>
            </div>
          </div>

          {/* Stores Carrying This Item (Small Looking One-by-One List Just Like Previously) */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-700">
                Compare Nearby Stores ({product.listings.length})
              </h3>
              <span className="text-[10px] font-bold text-slate-400">
                Lowest first
              </span>
            </div>

            <div className="space-y-1.5">
              {product.listings.map((listing, idx) => {
                const isCheapest = idx === 0;
                const priceDiff = idx > 0 ? Number(listing.price) - lowestPrice : 0;
                const qtyInCart = getItemQuantity(listing.inventory_id);

                return (
                  <div
                    key={listing.inventory_id}
                    className={`p-2.5 rounded-xl border flex items-center justify-between gap-2.5 transition-all ${
                      isCheapest
                        ? "bg-[#E8F5E9]/60 border-emerald-200/90 shadow-2xs"
                        : "bg-white border-slate-200/70 hover:border-slate-300"
                    }`}
                  >
                    {/* Store Info */}
                    <button
                      type="button"
                      onClick={() => onOpenStoreModal && onOpenStoreModal(listing)}
                      className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer group/store"
                    >
                      <Store
                        className={`w-4 h-4 flex-shrink-0 ${
                          isCheapest ? "text-[#073B2E]" : "text-slate-400"
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1">
                          <span className="text-xs font-bold text-[#073B2E] group-hover/store:underline truncate block">
                            {listing.store_name}
                          </span>
                          <Info className="w-2.5 h-2.5 text-slate-400 flex-shrink-0" />
                        </div>
                        <span className="text-[10px] text-slate-400 block leading-tight">
                          {listing.distance_miles.toFixed(1)} mi away
                        </span>
                      </div>
                    </button>

                    {/* Price & Difference */}
                    <div className="flex flex-col items-end justify-center flex-shrink-0 pl-1 text-right">
                      <span className="text-xs font-black text-[#073B2E]">
                        £{Number(listing.price).toFixed(2)}
                      </span>
                      {isCheapest ? (
                        <span className="text-[8.5px] font-extrabold text-[#073B2E] bg-[#E8F5E9] px-1.5 py-0.2 rounded">
                          Best Price
                        </span>
                      ) : priceDiff > 0 ? (
                        <span className="text-[9px] font-medium text-slate-400">
                          +£{priceDiff.toFixed(2)}
                        </span>
                      ) : null}
                    </div>

                    {/* Add Button */}
                    <div className="flex-shrink-0">
                      {qtyInCart > 0 ? (
                        <div className="flex items-center gap-0.5 h-7 bg-[#073B2E] text-white rounded-lg px-1.5 shadow-2xs">
                          <button
                            onClick={() => updateQuantity(listing.inventory_id, qtyInCart - 1)}
                            className="p-0.5 hover:bg-[#052C22] rounded cursor-pointer active:scale-90"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-2.5 h-2.5" />
                          </button>
                          <span className="text-[11px] font-bold px-1 min-w-[12px] text-center">
                            {qtyInCart}
                          </span>
                          <button
                            onClick={() => updateQuantity(listing.inventory_id, qtyInCart + 1)}
                            className="p-0.5 hover:bg-[#052C22] rounded cursor-pointer active:scale-90"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            addItem({
                              inventoryId: listing.inventory_id,
                              masterProductId: listing.master_product_id,
                              name: listing.product_name,
                              brand: listing.product_brand,
                              packSize: listing.pack_size,
                              price: Number(listing.price),
                              categoryIcon: listing.category_icon || "package",
                              imageUrl: product.imageUrl || listing.image_url || null,
                              storeId: listing.store_id,
                              storeName: listing.store_name,
                              storeAddress: listing.store_address,
                              storeLogoUrl: listing.store_logo_url || null,
                              distanceMiles: listing.distance_miles,
                            })
                          }
                          className={`h-7 px-3 rounded-lg font-bold text-xs transition-all active:scale-95 flex items-center gap-1 cursor-pointer ${
                            isCheapest
                              ? "bg-[#073B2E] hover:bg-[#052C22] text-white shadow-2xs"
                              : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                          }`}
                        >
                          <Plus className="w-3 h-3" />
                          <span>Add</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sticky Bottom Actions Matching Reference Mockup */}
        <div className="p-4 bg-white border-t border-slate-100 flex items-center gap-2.5">
          {cheapestListing && (
            <button
              type="button"
              onClick={() => {
                if (cheapestQtyInCart === 0) {
                  addItem({
                    inventoryId: cheapestListing.inventory_id,
                    masterProductId: cheapestListing.master_product_id,
                    name: cheapestListing.product_name,
                    brand: cheapestListing.product_brand,
                    packSize: cheapestListing.pack_size,
                    price: Number(cheapestListing.price),
                    categoryIcon: cheapestListing.category_icon || "package",
                    imageUrl: product.imageUrl || cheapestListing.image_url || null,
                    storeId: cheapestListing.store_id,
                    storeName: cheapestListing.store_name,
                    storeAddress: cheapestListing.store_address,
                    storeLogoUrl: cheapestListing.store_logo_url || null,
                    distanceMiles: cheapestListing.distance_miles,
                  });
                }
              }}
              className="flex-1 h-12 rounded-full bg-[#073B2E] hover:bg-[#052C22] text-white font-extrabold text-sm shadow-md active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-white" />
              <span>
                {cheapestQtyInCart > 0
                  ? `In Basket (${cheapestQtyInCart}) · £${(lowestPrice * cheapestQtyInCart).toFixed(2)}`
                  : `Add to Basket · £${lowestPrice.toFixed(2)}`}
              </span>
            </button>
          )}

          {cheapestListing && onOpenStoreModal && (
            <button
              type="button"
              onClick={() => onOpenStoreModal(cheapestListing)}
              className="h-12 px-4 rounded-full border border-slate-200 hover:border-slate-300 text-slate-700 font-bold text-xs transition-all active:scale-98 cursor-pointer flex items-center gap-1.5 shadow-2xs"
              title="Store Information"
            >
              <Store className="w-4 h-4 text-[#073B2E]" />
              <span className="hidden xs:inline">Store</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
