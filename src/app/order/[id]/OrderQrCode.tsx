"use client";

import React, { useState, useEffect } from "react";
import { QRCodeSVG } from "qrcode.react";

interface OrderQrCodeProps {
  value: string;
  orderInfo?: {
    id: string;
    code: string;
    total: number;
    stores?: string[];
  };
}

export function OrderQrCode({ value, orderInfo }: OrderQrCodeProps) {
  const [qrValue, setQrValue] = useState(value);

  useEffect(() => {
    if (typeof window !== "undefined") {
      if (value.includes("/store/verify")) {
        const path = value.substring(value.indexOf("/store/verify"));
        setQrValue(`${window.location.origin}${path}`);
      }

      if (orderInfo && orderInfo.id) {
        try {
          const existing = JSON.parse(localStorage.getItem("oneuk_recent_orders") || "[]");
          if (!existing.some((o: any) => o.id === orderInfo.id)) {
            const updated = [
              {
                id: orderInfo.id,
                code: orderInfo.code,
                total: orderInfo.total,
                stores: orderInfo.stores || [],
                createdAt: new Date().toISOString(),
                orderType: "pickup",
              },
              ...existing,
            ].slice(0, 10);
            localStorage.setItem("oneuk_recent_orders", JSON.stringify(updated));
          }
        } catch (e) {
          console.warn("Could not cache order in localStorage:", e);
        }
      }
    }
  }, [value, orderInfo]);

  return (
    <div className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-2xs inline-block">
      <QRCodeSVG
        value={qrValue}
        size={140}
        level="M"
        includeMargin={false}
        className="w-28 h-28 sm:w-36 sm:h-36"
      />
    </div>
  );
}
