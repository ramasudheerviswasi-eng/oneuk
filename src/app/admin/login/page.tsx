"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { loginAdmin } from "../actions";
import { ArrowRight, AlertCircle, Loader2 } from "lucide-react";
import { OneUKLogo } from "@/components/brand/OneUKLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const result = await loginAdmin(formData);

    if (result.success) {
      router.push("/admin");
      router.refresh();
    } else {
      setError(result.message || "Admin login failed.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center mb-2">
          <OneUKLogo variant="icon" size="lg" />
        </div>
        <h2 className="mt-3 text-center text-2xl font-bold tracking-tight text-slate-900">
          Marketplace Admin
        </h2>
        <p className="mt-1 text-center text-sm text-slate-600">
          Platform governance, merchant onboarding & system settings
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-sm ring-1 ring-slate-900/5 rounded-2xl sm:px-10">
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-rose-700">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                Admin Email
              </label>
              <input
                name="email"
                type="email"
                required
                placeholder="admin@oneuk.co.uk"
                className="mt-1.5 block w-full rounded-xl bg-white border border-slate-300 px-3.5 py-2.5 text-slate-900 placeholder:text-slate-400 shadow-2xs focus:border-[#073B2E] focus:outline-none focus:ring-1 focus:ring-[#073B2E] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                Password
              </label>
              <input
                name="password"
                type="password"
                required
                placeholder="••••••••"
                className="mt-1.5 block w-full rounded-xl bg-white border border-slate-300 px-3.5 py-2.5 text-slate-900 placeholder:text-slate-400 shadow-2xs focus:border-[#073B2E] focus:outline-none focus:ring-1 focus:ring-[#073B2E] text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full flex items-center justify-center gap-2 rounded-xl bg-[#073B2E] hover:bg-[#052C22] px-4 py-2.5 text-xs font-bold text-white shadow-sm disabled:opacity-50 transition-all active:scale-98 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <span>Access Admin Dashboard</span>
                  <ArrowRight className="w-4 h-4 text-emerald-400" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-6 text-center">
            <Link
              href="/"
              className="text-xs text-slate-500 hover:text-[#073B2E] font-medium transition-colors"
            >
              ← Return to Customer App
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
