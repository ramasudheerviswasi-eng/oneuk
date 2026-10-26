import { redirect } from "next/navigation";
import { getCurrentStore } from "../actions";
import { createClient } from "@/lib/supabase/server";
import { ShoppingBag, Clock, CheckCircle2 } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function StoreOrdersPage() {
  const store = await getCurrentStore();

  if (!store) {
    redirect("/store/login");
  }

  const supabase = await createClient();

  // Fetch orders for this store
  const { data: orders } = await supabase
    .from("store_orders")
    .select(`
      id,
      status,
      subtotal,
      created_at,
      checkout:checkouts (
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
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Incoming Customer Pickups</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Verify pickup codes, collect payment at counter, and hand over orders.
        </p>
      </div>

      {!orders || orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">No pickup orders yet</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              When customers in your area place click-and-collect orders on OneUK, they will appear here in real-time.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const checkout = order.checkout as any;
            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-base font-extrabold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-lg border border-blue-200/60">
                      #{checkout?.pickup_code || "----"}
                    </span>
                    <span className="text-xs font-semibold text-slate-900">
                      {checkout?.customer_name}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-slate-900">
                    £{Number(order.subtotal).toFixed(2)} to collect
                  </span>
                </div>

                <div className="text-xs text-slate-600 space-y-1">
                  <p>Phone: {checkout?.customer_phone}</p>
                  <p className="flex items-center gap-1 text-slate-500">
                    <Clock className="w-3.5 h-3.5" />
                    Pickup Time: {checkout?.pickup_time}
                  </p>
                </div>

                <div className="border-t border-slate-100 pt-2 space-y-1">
                  {order.order_items.map((item) => (
                    <div key={item.id} className="flex justify-between text-xs text-slate-700">
                      <span>
                        {item.quantity}x {item.product_name} ({item.pack_size})
                      </span>
                      <span>£{Number(item.line_total).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
