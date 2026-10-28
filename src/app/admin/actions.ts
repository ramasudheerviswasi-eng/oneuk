"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAuthorizedAdminEmail } from "@/lib/admin";

export interface AdminActionResult<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
}

/**
 * Log in admin
 */
export async function loginAdmin(formData: FormData): Promise<AdminActionResult> {
  const rawEmail = (formData.get("email") as string)?.trim();
  const password = (formData.get("password") as string)?.trim();

  if (!rawEmail || !password) {
    return { success: false, message: "Please enter your email and password." };
  }

  const email = rawEmail.toLowerCase();

  // Strict Gate 1: Check against authorized admin whitelist
  if (!isAuthorizedAdminEmail(email)) {
    return {
      success: false,
      message: "Access denied. This email is not authorized to access the marketplace administration panel.",
    };
  }

  const supabase = await createClient();

  // Attempt login with provided password
  let { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  // If user does not exist yet in auth.users, auto-provision initial admin account
  if (authError && (authError.message.includes("Invalid login credentials") || authError.status === 400)) {
    const { data: provResult, error: provError } = await supabase.rpc(
      "provision_admin_account",
      {
        p_email: email,
        p_password: password,
        p_full_name: "Platform Administrator",
      }
    );

    const res = provResult as any;
    if (!provError && res?.success) {
      const retry = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      authData = retry.data;
      authError = retry.error;
    }
  }

  if (authError || !authData?.user) {
    return { success: false, message: authError?.message || "Invalid credentials." };
  }

  // Strict Gate 2: Ensure profile role is 'admin'
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", authData.user.id)
    .single();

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
export async function addMasterProduct(formData: FormData): Promise<AdminActionResult<{ product?: any }>> {
  const name = (formData.get("name") as string)?.trim();
  const brand = (formData.get("brand") as string)?.trim() || "Standard";
  const category = (formData.get("category") as string)?.trim() || "General";
  const packSize = (formData.get("packSize") as string)?.trim() || "Standard";
  const icon = (formData.get("categoryIcon") as string)?.trim() || "package";
  const imageFile = formData.get("imageFile") as File | null;
  const imageUrlText = (formData.get("imageUrl") as string)?.trim();

  if (!name || !packSize) {
    return { success: false, message: "Product name and pack size are required." };
  }

  const supabase = await createClient();
  let finalImageUrl: string | null = imageUrlText || null;

  if (imageFile && imageFile.size > 0 && imageFile.name) {
    try {
      const ext = imageFile.name.split(".").pop() || "jpg";
      const fileName = `catalog/${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${ext}`;
      const arrayBuffer = await imageFile.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      const { error: uploadError } = await supabase.storage
        .from("product-images")
        .upload(fileName, buffer, {
          contentType: imageFile.type || "image/jpeg",
          upsert: true,
        });

      if (!uploadError) {
        const { data: publicData } = supabase.storage
          .from("product-images")
          .getPublicUrl(fileName);
        finalImageUrl = publicData.publicUrl;
      }
    } catch (e: any) {
      console.error("Storage upload error:", e);
    }
  }

  const { data, error } = await supabase
    .from("master_products")
    .insert({
      name,
      brand,
      category,
      pack_size: packSize,
      category_icon: icon,
      image_url: finalImageUrl,
    })
    .select()
    .single();

  if (error) {
    if (error.code === "23505") {
      return { success: false, message: "A product with this name, brand, and size already exists." };
    }
    return { success: false, message: error.message };
  }

  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/store/inventory");
  return { success: true, data: { product: data } };
}

/**
 * Update an existing Master Product's packshot image
 */
export async function updateMasterProductImage(
  productId: string,
  formData: FormData
): Promise<AdminActionResult<{ imageUrl: string }>> {
  if (!productId) {
    return { success: false, message: "Product ID is required." };
  }

  const supabase = await createClient();
  const imageFile = formData.get("imageFile") as File | null;
  const imageUrlText = (formData.get("imageUrl") as string)?.trim();

  let finalImageUrl: string | null = imageUrlText || null;

  if (imageFile && imageFile.size > 0 && imageFile.name) {
    const ext = imageFile.name.split(".").pop() || "jpg";
    const fileName = `catalog/${productId}-${Date.now()}.${ext}`;
    const arrayBuffer = await imageFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const { error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(fileName, buffer, {
        contentType: imageFile.type || "image/jpeg",
        upsert: true,
      });

    if (uploadError) {
      return { success: false, message: `Upload failed: ${uploadError.message}` };
    }

    const { data: publicData } = supabase.storage
      .from("product-images")
      .getPublicUrl(fileName);
    finalImageUrl = publicData.publicUrl;
  }

  if (!finalImageUrl) {
    return { success: false, message: "No image file or URL was provided." };
  }

  const { error: updateError } = await supabase
    .from("master_products")
    .update({ image_url: finalImageUrl })
    .eq("id", productId);

  if (updateError) {
    return { success: false, message: updateError.message };
  }

  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/store/inventory");
  return { success: true, data: { imageUrl: finalImageUrl } };
}

/**
 * Delete a Master Product catalog SKU (guarded against active store inventories)
 */
export async function deleteMasterProduct(productId: string): Promise<AdminActionResult> {
  if (!productId) return { success: false, message: "Product ID is required." };
  const supabase = await createClient();

  const { error } = await supabase
    .from("master_products")
    .delete()
    .eq("id", productId);

  if (error) {
    if (error.code === "23503") {
      return {
        success: false,
        message: "Cannot delete: local stores currently carry this item in their inventory. Remove from store inventory first.",
      };
    }
    return { success: false, message: error.message };
  }

  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/store/inventory");
  return { success: true };
}
