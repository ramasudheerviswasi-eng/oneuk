import React from "react";
import Link from "next/link";
import { getCurrentStore } from "./actions";
import { StoreNav } from "./components/StoreNav";
import { StoreHeader } from "./components/StoreHeader";

export const dynamic = "force-dynamic";

export default async function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const store = await getCurrentStore();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pb-20 md:pb-6">
      {store && <StoreHeader store={store} />}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6">
        {children}
      </main>
      {store && <StoreNav storeId={store.id} />}
    </div>
  );
}
