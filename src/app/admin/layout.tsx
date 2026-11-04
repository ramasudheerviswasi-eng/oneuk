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
        <header className="bg-[#0F2747] border-b border-slate-800 text-white sticky top-0 z-40 shadow-xs">
          <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link
                href="/admin"
                className="flex items-center gap-2"
              >
                <OneUKLogo size="sm" showTagline={false} variant="white" />
                <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-950/80 text-[#A7D949] border border-emerald-700/60 px-2 py-0.5 rounded-full">
                  Admin
                </span>
              </Link>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/"
                target="_blank"
                className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
              >
                <span>Storefront</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>

              <form action={logoutAdmin}>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-rose-400 transition-colors bg-slate-800/80 hover:bg-rose-950/40 border border-slate-700/60 px-3 py-1.5 rounded-lg cursor-pointer"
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
