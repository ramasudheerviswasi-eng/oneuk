"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export interface AdminActionResult {
  success: boolean;
  message?: string;
}

/**
 * Log in admin
 */
export async function loginAdmin(formData: FormData): Promise<AdminActionResult> {
  const email = (formData.get("email") as string)?.trim();
  const password = (formData.get("password") as string)?.trim();

  if (!email || !password) {
    return { success: false, message: "Please enter your email and password." };
  }

  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (authError || !authData.user) {
    return { success: false, message: authError?.message || "Invalid credentials." };
  }

  // Check or set admin profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", authData.user.id)
    .single();

  // If no role set, or during MVP test, ensure admin role
  if (!profile || profile.role !== "admin") {
    await supabase
      .from("profiles")
      .update({ role: "admin" })
      .eq("id", authData.user.id);
  }

  revalidatePath("/admin");
  return { success: true };
}

/**
 * Log out admin
 */
export async function logoutAdmin() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

/**
 * Toggle store approval status
 */
export async function updateStoreApprovalStatus(
  storeId: string,
  newStatus: "approved" | "pending" | "suspended"
): Promise<AdminActionResult> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("stores")
    .update({ status: newStatus, updated_at: new Date().toISOString() })
    .eq("id", storeId);

  if (error) return { success: false, message: error.message };

  revalidatePath("/admin");
  revalidatePath("/");
  return { success: true };
}

/**
 * Create a new Master Product catalog item
 */
export async function addMasterProduct(formData: FormData): Promise<AdminActionResult> {
  const name = (formData.get("name") as string)?.trim();
  const brand = (formData.get("brand") as string)?.trim() || "Standard";
  const category = (formData.get("category") as string)?.trim() || "General";
  const packSize = (formData.get("packSize") as string)?.trim() || "Standard";
  const icon = (formData.get("categoryIcon") as string)?.trim() || "package";

  if (!name || !packSize) {
    return { success: false, message: "Product name and pack size are required." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("master_products").insert({
    name,
    brand,
    category,
    pack_size: packSize,
    category_icon: icon,
  });

  if (error) {
    if (error.code === "23505") {
      return { success: false, message: "A product with this name, brand, and size already exists." };
    }
    return { success: false, message: error.message };
  }

  revalidatePath("/admin");
  revalidatePath("/");
  return { success: true };
}
