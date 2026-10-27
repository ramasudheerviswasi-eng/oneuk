"use client";

import React, { useState, useEffect } from "react";
import { QRCodeSVG } from "qrcode.react";

export function OrderQrCode({ value }: { value: string }) {
  const [qrValue, setQrValue] = useState(value);

  useEffect(() => {
    if (typeof window !== "undefined" && value.includes("/store/verify")) {
      const path = value.substring(value.indexOf("/store/verify"));
      setQrValue(`${window.location.origin}${path}`);
    }
  }, [value]);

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
