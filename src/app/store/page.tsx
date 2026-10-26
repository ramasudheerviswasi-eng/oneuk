import { redirect } from "next/navigation";
import { getCurrentStore } from "./actions";

export const dynamic = "force-dynamic";

export default async function StoreIndexPage() {
  const store = await getCurrentStore();

  if (!store) {
    redirect("/store/login");
  }

  redirect("/store/inventory");
}
