import { redirect } from "next/navigation";
import { getCurrentStore } from "../actions";
import { Store, MapPin, Phone, CheckCircle, ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function StoreProfilePage() {
  const store = await getCurrentStore();

  if (!store) {
    redirect("/store/login");
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Store Profile & Location</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Your registered physical location used to match nearby shoppers on OneUK.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center text-white">
            <Store className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">{store.name}</h3>
            <span className="inline-flex items-center gap-1 text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-medium">
              <CheckCircle className="w-3 h-3" />
              Status: {store.status}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 space-y-1">
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
              Street Address
            </span>
            <p className="text-slate-800 font-medium">{store.address_line1}</p>
            <p className="text-slate-500">{store.city}, {store.postcode}</p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 space-y-1">
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
              Contact Phone
            </span>
            <p className="text-slate-800 font-medium flex items-center gap-1.5 mt-0.5">
              <Phone className="w-3.5 h-3.5 text-slate-400" />
              {store.phone}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-100/80 space-y-1 sm:col-span-2">
            <span className="text-[10px] font-semibold text-blue-700 uppercase tracking-wider flex items-center gap-1">
              <MapPin className="w-3 h-3 text-blue-600" />
              Geocoded GPS Coordinates (Single Source of Truth)
            </span>
            <p className="font-mono text-xs text-blue-900">
              Latitude: {store.lat.toFixed(5)} • Longitude: {store.lng.toFixed(5)}
            </p>
            <p className="text-[11px] text-blue-700/80">
              Automatically derived from UK Postcode {store.postcode}. Customers within your discovery radius discover your products based on these coordinates.
            </p>
          </div>
        </div>

        <div className="pt-2 flex items-center gap-2 text-xs text-slate-400 border-t border-slate-100">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Hyperlocal GPS discovery verified and active for this store branch.</span>
        </div>
      </div>
    </div>
  );
}
