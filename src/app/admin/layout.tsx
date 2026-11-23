import React from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ShieldCheck, LogOut, ExternalLink } from "lucide-react";
import { logoutAdmin } from "./actions";

import { OneUKLogo } from "@/components/brand/OneUKLogo";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {user && (
        <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-2xs">
          <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Link
                href="/admin"
                className="flex items-center gap-2 active:scale-95 transition-transform"
                aria-label="OneUK Admin"
              >
                <OneUKLogo variant="icon" size="sm" />
                <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-[#073B2E] border border-emerald-200/80 px-2 py-0.5 rounded-full">
                  Admin
                </span>
              </Link>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/"
                target="_blank"
                className="text-xs font-semibold text-slate-600 hover:text-[#073B2E] flex items-center gap-1 transition-colors"
              >
                <span>Storefront</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
              </Link>

              <form action={logoutAdmin}>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-rose-600 transition-colors bg-white hover:bg-rose-50 border border-slate-200 px-3 py-1.5 rounded-lg cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </form>
            </div>
          </div>
        </header>
      )}

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
        {children}
      </main>
    </div>
  );
}
