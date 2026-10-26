"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { registerStoreOwner } from "../actions";
import { Store, ArrowRight, AlertCircle, Loader2, MapPin, CheckCircle2 } from "lucide-react";

export default function StoreRegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
        <div className="flex justify-center">
          <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md">
            <Store className="w-6 h-6" />
          </div>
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
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Store / Shop Name *
                </label>
                <input
                  name="storeName"
                  type="text"
                  required
                  placeholder="e.g. High Street Grocers"
                  className="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-900 shadow-sm focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Owner / Manager Name
                </label>
                <input
                  name="fullName"
                  type="text"
                  placeholder="e.g. David Smith"
                  className="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-900 shadow-sm focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Business Email *
                </label>
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="store@example.co.uk"
                  className="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-900 shadow-sm focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Contact Phone *
                </label>
                <input
                  name="phone"
                  type="tel"
                  required
                  placeholder="07123 456789"
                  className="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-900 shadow-sm focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Password *
              </label>
              <input
                name="password"
                type="password"
                required
                placeholder="At least 6 characters"
                className="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-900 shadow-sm focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-sm"
              />
            </div>

            <div className="pt-2 border-t border-slate-200">
              <div className="flex items-center gap-1.5 mb-2 text-slate-900">
                <MapPin className="w-4 h-4 text-blue-600" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Store Location (For Hyperlocal GPS)
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-600">
                    UK Postcode * (Auto-geocoded)
                  </label>
                  <input
                    name="postcode"
                    type="text"
                    required
                    placeholder="e.g. SW1A 1AA"
                    className="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-900 font-mono shadow-sm focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-sm uppercase"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-600">
                    Street Address *
                  </label>
                  <input
                    name="addressLine1"
                    type="text"
                    required
                    placeholder="e.g. 14 High Street"
                    className="mt-1 block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-900 shadow-sm focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-blue-50/80 border border-blue-100 flex items-start gap-2.5 text-xs text-blue-800">
              <CheckCircle2 className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
              <span>
                Your postcode is automatically geocoded so customers within your local radius can find your products.
              </span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-4 w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-50 transition-colors"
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
          </form>

          <div className="mt-6 border-t border-slate-200 pt-6 text-center">
            <p className="text-sm text-slate-600">
              Already have a store account?{" "}
              <Link
                href="/store/login"
                className="font-medium text-blue-600 hover:text-blue-500 hover:underline"
              >
                Log in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
