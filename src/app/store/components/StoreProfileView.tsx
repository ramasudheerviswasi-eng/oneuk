"use client";

import React, { useState } from "react";
import { Store, MapPin, Phone, CheckCircle, ShieldCheck } from "lucide-react";
import { TermsAndPrivacyModal } from "@/components/common/TermsAndPrivacyModal";

interface StoreProfileViewProps {
  store: {
    id: string;
    name: string;
    address_line1?: string;
    city?: string;
    postcode: string;
    status: string;
    phone?: string;
  };
}

export function StoreProfileView({ store }: StoreProfileViewProps) {
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Store Profile & Location</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Your registered physical location used to match nearby shoppers on OneUK.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="w-12 h-12 rounded-xl bg-[#073B2E] flex items-center justify-center text-white shadow-xs">
            <Store className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">{store.name}</h3>
            <span className="inline-flex items-center gap-1 text-xs text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full font-medium border border-emerald-200/60 capitalize">
              <CheckCircle className="w-3 h-3 text-[#073B2E]" />
              {store.status}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 space-y-1">
            <span className="text-[11px] font-medium text-slate-500">
              Street address
            </span>
            <p className="text-slate-900 font-semibold">{store.address_line1}</p>
            <p className="text-slate-500">{store.city}, {store.postcode}</p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 space-y-1">
            <span className="text-[11px] font-medium text-slate-500">
              Contact phone
            </span>
            <p className="text-slate-900 font-semibold flex items-center gap-1.5 mt-0.5">
              <Phone className="w-3.5 h-3.5 text-slate-400" />
              {store.phone}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/70 space-y-1 sm:col-span-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-950">
              <MapPin className="w-3.5 h-3.5 text-[#073B2E]" />
              <span>Local discovery radius</span>
            </div>
            <p className="text-xs text-emerald-900/90 leading-relaxed">
              Shoppers in {store.city || "your area"} searching near postcode <strong className="font-semibold text-emerald-950">{store.postcode}</strong> can discover and order your groceries.
            </p>
          </div>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-500 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#073B2E] flex-shrink-0" />
            <span>Store profile is verified and active on OneUK.</span>
          </div>
          <button
            type="button"
            onClick={() => setIsTermsOpen(true)}
            className="text-[11px] font-bold text-[#073B2E] hover:underline underline-offset-2 cursor-pointer text-left sm:text-right"
          >
            Merchant Terms &amp; Privacy Policy
          </button>
        </div>
      </div>

      <TermsAndPrivacyModal
        isOpen={isTermsOpen}
        onClose={() => setIsTermsOpen(false)}
        initialSection="store"
      />
    </div>
  );
}
