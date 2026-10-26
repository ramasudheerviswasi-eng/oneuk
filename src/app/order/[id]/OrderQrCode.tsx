"use client";

import React from "react";
import { QRCodeSVG } from "qrcode.react";

export function OrderQrCode({ value }: { value: string }) {
  return (
    <div className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-2xs inline-block">
      <QRCodeSVG
        value={value}
        size={140}
        level="M"
        includeMargin={false}
        className="w-28 h-28 sm:w-36 sm:h-36"
      />
    </div>
  );
}
