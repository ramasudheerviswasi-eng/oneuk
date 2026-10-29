import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AdminDashboard } from "./AdminDashboard";
import { isAuthorizedAdminEmail } from "@/lib/admin";
import { getAdminJitSummary } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email || !isAuthorizedAdminEmail(user.email)) {
    redirect("/admin/login");
  }

  // Fast JIT Summary on Mount (< 25ms aggregate counts, zero bulky row dump)
  const summary = await getAdminJitSummary();

  return <AdminDashboard initialSummary={summary} />;
}
