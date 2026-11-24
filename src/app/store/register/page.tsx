"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { registerStoreOwner } from "../actions";
import { Store, ArrowRight, AlertCircle, Loader2, MapPin, CheckCircle2 } from "lucide-react";
import { OneUKLogo } from "@/components/brand/OneUKLogo";
import { TermsAndPrivacyModal } from "@/components/common/TermsAndPrivacyModal";

export default function StoreRegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isTermsOpen, setIsTermsOpen] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const result = await registerStoreOwner(formData);

    if (result.success) {
      router.push("/store/inventory");
      router.refresh();
    } else {
      setError(result.message || "Registration failed.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-lg">
        <div className="flex justify-center mb-2">
          <OneUKLogo variant="icon" size="lg" />
        </div>
        <h2 className="mt-4 text-center text-2xl font-bold tracking-tight text-slate-900">
          Register Your Store
        </h2>
        <p className="mt-1 text-center text-sm text-slate-600">
          Join OneUK to receive nearby customer grocery pickup orders
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg">
        <div className="bg-white py-8 px-6 shadow-sm ring-1 ring-slate-900/5 rounded-2xl sm:px-10">
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-rose-700">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Store or shop name *
                </label>
                <input
                  name="storeName"
                  type="text"
                  required
                  placeholder="e.g. High Street Grocers"
                  className="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-900 shadow-sm focus:border-[#073B2E] focus:ring-1 focus:ring-[#073B2E] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Owner or manager name
                </label>
                <input
                  name="fullName"
                  type="text"
                  placeholder="e.g. David Smith"
                  className="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-900 shadow-sm focus:border-[#073B2E] focus:ring-1 focus:ring-[#073B2E] text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Business email *
                </label>
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="store@example.co.uk"
                  className="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-900 shadow-sm focus:border-[#073B2E] focus:ring-1 focus:ring-[#073B2E] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Contact phone *
                </label>
                <input
                  name="phone"
                  type="tel"
                  required
                  placeholder="07123 456789"
                  className="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-900 shadow-sm focus:border-[#073B2E] focus:ring-1 focus:ring-[#073B2E] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Password *
              </label>
              <input
                name="password"
                type="password"
                required
                placeholder="At least 6 characters"
                className="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-900 shadow-sm focus:border-[#073B2E] focus:ring-1 focus:ring-[#073B2E] text-sm"
              />
            </div>

            <div className="pt-2 border-t border-slate-200">
              <div className="flex items-center gap-1.5 mb-2 text-slate-900">
                <MapPin className="w-4 h-4 text-[#073B2E]" />
                <span className="text-xs font-bold text-slate-800">
                  Store location
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    UK postcode *
                  </label>
                  <input
                    name="postcode"
                    type="text"
                    required
                    placeholder="e.g. SW1A 1AA"
                    className="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-900 font-mono shadow-sm focus:border-[#073B2E] focus:ring-1 focus:ring-[#073B2E] text-sm uppercase"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Street address *
                  </label>
                  <input
                    name="addressLine1"
                    type="text"
                    required
                    placeholder="e.g. 14 High Street"
                    className="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-900 shadow-sm focus:border-[#073B2E] focus:ring-1 focus:ring-[#073B2E] text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-emerald-50/80 border border-emerald-200/80 flex items-start gap-2.5 text-xs text-emerald-950">
              <CheckCircle2 className="w-4 h-4 text-[#073B2E] flex-shrink-0 mt-0.5" />
              <span>
                Nearby shoppers within pickup or delivery distance will discover your store based on this postcode.
              </span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-4 w-full flex items-center justify-center gap-2 rounded-xl bg-[#073B2E] hover:bg-[#052C22] px-4 py-3 text-sm font-bold text-white shadow-xs disabled:opacity-50 transition-all cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating Store Account...
                </>
              ) : (
                <>
                  Complete Registration
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {/* Terms & Privacy Footnote */}
            <p className="text-[11px] text-slate-500 text-center leading-normal pt-1.5 px-2">
              By registering, you agree to OneUK&apos;s{" "}
              <button
                type="button"
                onClick={() => setIsTermsOpen(true)}
                className="font-bold text-[#073B2E] hover:underline underline-offset-2 cursor-pointer"
              >
                Terms &amp; Conditions
              </button>{" "}
              and{" "}
              <button
                type="button"
                onClick={() => setIsTermsOpen(true)}
                className="font-bold text-[#073B2E] hover:underline underline-offset-2 cursor-pointer"
              >
                Privacy Policy
              </button>
              .
            </p>
          </form>

          <div className="mt-6 border-t border-slate-200 pt-6 text-center">
            <p className="text-sm text-slate-600">
              Already have a store account?{" "}
              <Link
                href="/store/login"
                className="font-semibold text-[#073B2E] hover:text-[#052C22] hover:underline"
              >
                Log in here
              </Link>
            </p>
          </div>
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
