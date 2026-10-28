"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  X,
  Check,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Loader2,
  Crop as CropIcon,
} from "lucide-react";

interface ImageCropModalProps {
  isOpen: boolean;
  file: File | null;
  onClose: () => void;
  onCropComplete: (croppedFile: File) => void;
  targetSize?: number; // default 800px output square
}

export function ImageCropModal({
  isOpen,
  file,
  onClose,
  onCropComplete,
  targetSize = 800,
}: ImageCropModalProps) {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [imageObj, setImageObj] = useState<HTMLImageElement | null>(null);
  const [naturalSize, setNaturalSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });

  // Zoom & Pan state
  const [zoom, setZoom] = useState<number>(1);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isProcessing, setIsProcessing] = useState(false);

  // Viewport DOM size (fixed 280px on mobile, 320px on sm+)
  const VIEWPORT_SIZE = 300;

  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const initialOffsetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const isDraggingRef = useRef(false);

  // Load selected file into object URL & image object
  useEffect(() => {
    if (!file || !isOpen) {
      setImageSrc(null);
      setImageObj(null);
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setImageSrc(objectUrl);

    const img = new Image();
    img.src = objectUrl;
    img.onload = () => {
      setNaturalSize({ width: img.naturalWidth, height: img.naturalHeight });
      setImageObj(img);
      setZoom(1);
      setOffset({ x: 0, y: 0 });
    };

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [file, isOpen]);

  // Compute base cover scale so image fills the 1:1 viewport completely
  const baseScale = React.useMemo(() => {
    if (!naturalSize.width || !naturalSize.height) return 1;
    return Math.max(
      VIEWPORT_SIZE / naturalSize.width,
      VIEWPORT_SIZE / naturalSize.height
    );
  }, [naturalSize]);

  // Clamped max offset bounds to prevent dead/empty space inside the crop box
  const getMaxOffset = useCallback(
    (currentZoom: number) => {
      if (!naturalSize.width || !naturalSize.height) return { maxX: 0, maxY: 0 };
      const currentWidth = naturalSize.width * baseScale * currentZoom;
      const currentHeight = naturalSize.height * baseScale * currentZoom;
      return {
        maxX: Math.max(0, (currentWidth - VIEWPORT_SIZE) / 2),
        maxY: Math.max(0, (currentHeight - VIEWPORT_SIZE) / 2),
      };
    },
    [naturalSize, baseScale]
  );

  // Clamp current offset when zoom changes
  const clampOffset = useCallback(
    (x: number, y: number, currentZoom: number) => {
      const { maxX, maxY } = getMaxOffset(currentZoom);
      return {
        x: Math.min(maxX, Math.max(-maxX, x)),
        y: Math.min(maxY, Math.max(-maxY, y)),
      };
    },
    [getMaxOffset]
  );

  const handleZoomChange = (newZoom: number) => {
    const clampedZoom = Math.min(3, Math.max(1, newZoom));
    setZoom(clampedZoom);
    setOffset((prev) => clampOffset(prev.x, prev.y, clampedZoom));
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    isDraggingRef.current = true;
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    initialOffsetRef.current = { ...offset };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current || !dragStartRef.current) return;
    const deltaX = e.clientX - dragStartRef.current.x;
    const deltaY = e.clientY - dragStartRef.current.y;

    const rawX = initialOffsetRef.current.x + deltaX;
    const rawY = initialOffsetRef.current.y + deltaY;

    setOffset(clampOffset(rawX, rawY, zoom));
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    isDraggingRef.current = false;
    dragStartRef.current = null;
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  // Reset to auto-centered default
  const handleReset = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  // Canvas Crop & High-Resolution Export
  const handleApplyCrop = async () => {
    if (!imageObj || !file) return;
    setIsProcessing(true);

    try {
      const canvas = document.createElement("canvas");
      canvas.width = targetSize;
      canvas.height = targetSize;
      const ctx = canvas.getContext("2d");

      if (!ctx) {
        throw new Error("Unable to create canvas context");
      }

      // Smooth bicubic resampling
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      // Fill canvas background with clean white for JPEG
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, targetSize, targetSize);

      // Coordinate transformation mapping viewport -> canvas
      const scaleToCanvas = targetSize / VIEWPORT_SIZE;

      ctx.save();
      // Move to canvas center
      ctx.translate(targetSize / 2, targetSize / 2);

      // Apply scaled offset & zoom
      ctx.translate(offset.x * scaleToCanvas, offset.y * scaleToCanvas);
      ctx.scale(zoom * scaleToCanvas, zoom * scaleToCanvas);

      // Draw image centered
      const baseWidth = naturalSize.width * baseScale;
      const baseHeight = naturalSize.height * baseScale;

      ctx.drawImage(
        imageObj,
        -baseWidth / 2,
        -baseHeight / 2,
        baseWidth,
        baseHeight
      );

      ctx.restore();

      // Convert to blob (WebP with JPEG fallback, 82% quality - CivicLens standard)
      let blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), "image/webp", 0.82)
      );

      let extension = ".webp";
      let mimeType = "image/webp";

      if (!blob) {
        blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob((b) => resolve(b), "image/jpeg", 0.85)
        );
        extension = ".jpg";
        mimeType = "image/jpeg";
      }

      if (!blob) {
        throw new Error("Canvas to blob conversion failed");
      }

      const originalBaseName = file.name.replace(/\.[^/.]+$/, "");
      const croppedFileName = `${originalBaseName}-square${extension}`;
      const croppedFile = new File([blob], croppedFileName, {
        type: mimeType,
        lastModified: Date.now(),
      });

      onCropComplete(croppedFile);
      onClose();
    } catch (err) {
      console.error("Crop failure:", err);
      alert("Failed to crop image. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isOpen || !file) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity cursor-pointer animate-in fade-in"
      />

      {/* Modal Dialog */}
      <div className="relative z-10 bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl p-4 sm:p-5 shadow-2xl space-y-4 text-white">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <CropIcon className="w-4 h-4 text-[#0B8E3B]" />
            <h3 className="text-sm font-bold text-slate-100">Crop & Frame Product</h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              1:1 Square
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Viewport Frame (Strict 1:1 Square) */}
        <div className="flex flex-col items-center">
          <div
            style={{ width: `${VIEWPORT_SIZE}px`, height: `${VIEWPORT_SIZE}px` }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="relative overflow-hidden rounded-xl border-2 border-emerald-500/90 shadow-2xl bg-black cursor-grab active:cursor-grabbing select-none touch-none"
          >
            {/* The Image being panned & zoomed */}
            {imageSrc && naturalSize.width > 0 && (
              <img
                src={imageSrc}
                alt="Crop preview"
                draggable={false}
                style={{
                  width: `${naturalSize.width * baseScale}px`,
                  height: `${naturalSize.height * baseScale}px`,
                  maxWidth: "none",
                  transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
                  transformOrigin: "center center",
                }}
                className="absolute top-1/2 left-1/2 pointer-events-none transition-transform duration-75 ease-out select-none"
              />
            )}

            {/* Rule-of-Thirds Grid Overlay */}
            <div className="absolute inset-0 pointer-events-none grid grid-cols-3 grid-rows-3 border border-white/20 divide-x divide-y divide-white/15 opacity-60" />

            {/* Corner Alignment Markers */}
            <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-emerald-400 pointer-events-none" />
            <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-emerald-400 pointer-events-none" />
            <div className="absolute bottom-2 left-2 w-3 h-2 border-b-2 border-l-2 border-emerald-400 pointer-events-none" />
            <div className="absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-emerald-400 pointer-events-none" />
          </div>

          <p className="text-[11px] text-slate-400 mt-2 text-center">
            Drag to center the item • Zoom slider to crop out background
          </p>
        </div>

        {/* Controls: Zoom slider & Reset */}
        <div className="bg-slate-800/80 rounded-xl p-3 space-y-2 border border-slate-700/60">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span className="font-semibold text-[11px]">Zoom / Frame</span>
            <span className="text-[11px] font-mono text-emerald-400">
              {zoom.toFixed(1)}x
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleZoomChange(zoom - 0.2)}
              className="p-1 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
              title="Zoom out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>

            <input
              type="range"
              min="1"
              max="3"
              step="0.05"
              value={zoom}
              onChange={(e) => handleZoomChange(parseFloat(e.target.value))}
              className="flex-1 accent-[#0B8E3B] h-1.5 bg-slate-700 rounded-lg cursor-pointer"
            />

            <button
              type="button"
              onClick={() => handleZoomChange(zoom + 0.2)}
              className="p-1 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
              title="Zoom in"
            >
              <ZoomIn className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors ml-1 cursor-pointer"
              title="Reset position & zoom"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleApplyCrop}
            disabled={isProcessing}
            className="flex-1 py-2.5 rounded-xl bg-[#0B8E3B] hover:bg-[#087531] text-white text-xs font-bold transition-all active:scale-95 flex items-center justify-center gap-1.5 shadow-md shadow-emerald-950/40 cursor-pointer disabled:opacity-50"
          >
            {isProcessing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Check className="w-4 h-4" />
            )}
            <span>Apply 1:1 Crop</span>
          </button>
        </div>
      </div>
    </div>
  );
}
