import { redirect } from "next/navigation";
import { getCurrentStore } from "../actions";
import { createClient } from "@/lib/supabase/server";
import { CheckCircle, ShieldCheck, AlertCircle, ArrowLeft, Phone } from "lucide-react";
import Link from "next/link";
import { revalidatePath } from "next/cache";

export const dynamic = "force-dynamic";

interface VerifyPageProps {
  searchParams: Promise<{ code?: string; orderId?: string }>;
}

export default async function StoreVerifyPage({ searchParams }: VerifyPageProps) {
  const store = await getCurrentStore();
  const { code } = await searchParams;

  if (!store) {
    redirect(`/store/login?redirect=/store/verify?code=${code || ""}`);
  }

  if (!code) {
    return (
      <div className="max-w-md mx-auto p-6 bg-white rounded-3xl border border-slate-200 text-center space-y-3">
        <AlertCircle className="w-10 h-10 text-amber-500 mx-auto" />
        <h2 className="text-base font-bold text-slate-900">Missing Pickup Code</h2>
        <p className="text-xs text-slate-500">Scan a valid customer QR code or enter code manually.</p>
        <Link href="/store/orders" className="text-xs text-blue-600 font-semibold hover:underline block">
          Back to Orders
        </Link>
      </div>
    );
  }

  const cleanCode = code.trim().replace("#", "");
  const supabase = await createClient();

  // Find order for this store matching pickup code
  const { data: storeOrders } = await supabase
    .from("store_orders")
    .select(`
      id,
      status,
      subtotal,
      created_at,
      checkout:checkouts!inner (
        pickup_code,
        customer_name,
        customer_phone,
        pickup_time
      ),
      order_items (
        id,
        product_name,
        pack_size,
        unit_price,
        quantity,
        line_total
      )
    `)
    .eq("store_id", store.id)
    .eq("checkout.pickup_code", cleanCode)
    .limit(1);

  const matchedOrder = storeOrders && storeOrders.length > 0 ? storeOrders[0] : null;

  async function completeOrderAction() {
    "use server";
    if (!matchedOrder) return;
    const client = await createClient();
    await client
      .from("store_orders")
      .update({ status: "completed", updated_at: new Date().toISOString() })
      .eq("id", matchedOrder.id);

    revalidatePath("/store/orders");
    redirect("/store/orders");
  }

  if (!matchedOrder) {
    return (
      <div className="max-w-md mx-auto p-8 bg-white rounded-3xl border border-slate-200 text-center space-y-4 shadow-sm">
        <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h2 className="text-base font-bold text-slate-900">
          No Order Found for #{cleanCode}
        </h2>
        <p className="text-xs text-slate-500">
          There is no pending pickup order for code #{cleanCode} at <strong>{store.name}</strong>.
        </p>
        <Link
          href="/store/orders"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 text-xs font-semibold text-slate-700 hover:bg-slate-200"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>View All Store Orders</span>
        </Link>
      </div>
    );
  }

  const chk = matchedOrder.checkout as any;
  const items = matchedOrder.order_items || [];

  return (
    <div className="max-w-md mx-auto space-y-4">
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <span className="font-mono text-2xl font-black text-blue-600 bg-blue-50 px-3 py-1 rounded-xl border border-blue-200">
            #{cleanCode}
          </span>
          <span
            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
              matchedOrder.status === "completed"
                ? "bg-slate-100 text-slate-700"
                : "bg-emerald-100 text-emerald-800"
            }`}
          >
            {matchedOrder.status}
          </span>
        </div>

        <div>
          <h3 className="text-base font-bold text-slate-900">{chk.customer_name}</h3>
          <p className="text-xs text-slate-500 font-mono flex items-center gap-1 mt-0.5">
            <Phone className="w-3.5 h-3.5 text-slate-400" />
            {chk.customer_phone}
          </p>
        </div>

        {/* Amount to collect */}
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-between">
          <span className="text-xs font-bold text-emerald-900 uppercase tracking-wider">
            Total to Collect at Till:
          </span>
          <span className="text-2xl font-black text-emerald-800">
            £{Number(matchedOrder.subtotal).toFixed(2)}
          </span>
        </div>

        {/* Items list */}
        <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
            Ordered Items:
          </span>
          {items.map((item) => (
            <div key={item.id} className="flex justify-between py-1 border-b border-slate-50">
              <span>
                {item.quantity}x {item.product_name} ({item.pack_size})
              </span>
              <span className="font-bold text-slate-900">£{Number(item.line_total).toFixed(2)}</span>
            </div>
          ))}
        </div>

        {/* Complete action */}
        {matchedOrder.status !== "completed" ? (
          <form action={completeOrderAction} className="pt-2">
            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 transition-colors"
            >
              <CheckCircle className="w-5 h-5 text-emerald-400" />
              <span>Collect £{Number(matchedOrder.subtotal).toFixed(2)} & Hand Over</span>
            </button>
          </form>
        ) : (
          <div className="p-3 bg-slate-100 rounded-xl text-center text-xs font-medium text-slate-600">
            ✓ This order has already been collected and completed.
          </div>
        )}
      </div>

      <div className="text-center">
        <Link href="/store/orders" className="text-xs font-semibold text-slate-500 hover:underline">
          ← Back to Orders Dashboard
        </Link>
      </div>
    </div>
  );
}
