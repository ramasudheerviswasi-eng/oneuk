"use client";

import React, { useState, useTransition } from "react";
import { X, Upload, Plus, Loader2, Image as ImageIcon, Crop as CropIcon } from "lucide-react";
import { addMasterProduct } from "../actions";
import { ImageCropModal } from "./ImageCropModal";

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProductAdded: (product: any) => void;
}

const CATEGORIES = [
  "Dairy & Eggs",
  "Bakery",
  "Pantry & Tinned",
  "Beverages & Hot Drinks",
  "Snacks & Confectionery",
  "Fresh Produce",
  "Household & Cleaning",
  "Personal Care",
];

const ICONS = [
  { value: "package", label: "General Package" },
  { value: "milk", label: "Milk / Dairy" },
  { value: "bread", label: "Bread / Bakery" },
  { value: "coffee", label: "Coffee / Drinks" },
  { value: "apple", label: "Produce / Fresh" },
  { value: "cookie", label: "Snack / Sweets" },
  { value: "spray", label: "Cleaning / Spray" },
];

export function AddProductModal({
  isOpen,
  onClose,
  onProductAdded,
}: AddProductModalProps) {
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState("Dairy & Eggs");
  const [packSize, setPackSize] = useState("");
  const [icon, setIcon] = useState("package");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [rawFileToCrop, setRawFileToCrop] = useState<File | null>(null);
  const [isPending, startTransition] = useTransition();

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !packSize.trim()) return;

    const formData = new FormData();
    formData.append("name", name.trim());
    formData.append("brand", brand.trim() || "Standard");
    formData.append("category", category);
    formData.append("packSize", packSize.trim());
    formData.append("categoryIcon", icon);

    if (imageFile) {
      formData.append("imageFile", imageFile);
    }
    if (imageUrl.trim()) {
      formData.append("imageUrl", imageUrl.trim());
    }

    startTransition(async () => {
      const res = await addMasterProduct(formData);
      if (res.success) {
        setName("");
        setBrand("");
        setPackSize("");
        setImageFile(null);
        setImageUrl("");
        setImagePreview(null);
        onClose();
        if (res.data?.product) {
          onProductAdded(res.data.product);
        }
      } else {
        alert(res.message || "Failed to add product.");
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity cursor-pointer animate-in fade-in"
        aria-hidden="true"
      />

      {/* Modal Dialog */}
      <div className="relative z-10 bg-white w-full max-w-md rounded-2xl p-5 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-sm font-bold text-slate-900">Add Canonical Master SKU</h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-700">Product Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. Semi Skimmed Milk or Sourdough Loaf"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">Brand</label>
              <input
                type="text"
                placeholder="e.g. Cravendale or Warburtons"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">Pack Size *</label>
              <input
                type="text"
                required
                placeholder="e.g. 2 Litres or 800g"
                value={packSize}
                onChange={(e) => setPackSize(e.target.value)}
                className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">Category Icon</label>
              <select
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                {ICONS.map((i) => (
                  <option key={i.value} value={i.value}>
                    {i.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Product Packshot Photo Upload */}
          <div className="pt-1">
            <label className="block text-xs font-medium text-slate-700">Product Packshot Photo</label>
            <div className="mt-1.5 flex items-center gap-3">
              <div className="w-14 h-14 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center flex-shrink-0 overflow-hidden shadow-2xs">
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-full h-full object-contain p-1"
                  />
                ) : (
                  <ImageIcon className="w-6 h-6 text-slate-300" />
                )}
              </div>

              <div className="flex-1 space-y-1">
                <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors">
                  <Upload className="w-3.5 h-3.5 text-slate-500" />
                  <span>{imageFile ? "Change Photo" : "Choose Photo"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setRawFileToCrop(file);
                        e.target.value = "";
                      }
                    }}
                  />
                </label>
                <p className="text-[10px] text-slate-400">Standard 1:1 square crop tool opens automatically.</p>
              </div>
            </div>

            <input
              type="url"
              placeholder="Or paste image URL (optional)"
              value={imageUrl}
              onChange={(e) => {
                setImageUrl(e.target.value);
                if (!imageFile && e.target.value) {
                  setImagePreview(e.target.value);
                }
              }}
              className="mt-2 block w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none placeholder:text-slate-400"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending || !name || !packSize}
              className="flex-1 py-2.5 rounded-xl bg-[#0B8E3B] hover:bg-[#087531] text-xs font-bold text-white disabled:opacity-50 flex items-center justify-center gap-1.5 shadow-sm active:scale-98 transition-all cursor-pointer"
            >
              {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              <span>Add Canonical SKU</span>
            </button>
          </div>
        </form>
      </div>

      {/* 1:1 Square Packshot Crop Modal */}
      <ImageCropModal
        isOpen={!!rawFileToCrop}
        file={rawFileToCrop}
        onClose={() => setRawFileToCrop(null)}
        onCropComplete={(croppedFile) => {
          setImageFile(croppedFile);
          setImagePreview(URL.createObjectURL(croppedFile));
          setRawFileToCrop(null);
        }}
      />
    </div>
  );
}
