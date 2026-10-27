import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AdminDashboard } from "./AdminDashboard";
import { isAuthorizedAdminEmail } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email || !isAuthorizedAdminEmail(user.email)) {
    redirect("/admin/login");
  }

  // Fetch all stores
  const { data: stores } = await supabase
    .from("stores")
    .select("*")
    .order("created_at", { ascending: false });

  // Fetch all master catalog products
  const { data: products } = await supabase
    .from("master_products")
    .select("*")
    .order("category", { ascending: true })
    .order("name", { ascending: true });

  // Fetch checkouts with associated store orders and store names
  const { data: orders } = await supabase
    .from("checkouts")
    .select("*, store_orders(*, stores(name))")
    .order("created_at", { ascending: false });

  return (
    <AdminDashboard
      initialStores={stores || []}
      initialProducts={products || []}
      initialOrders={orders || []}
    />
  );
}
