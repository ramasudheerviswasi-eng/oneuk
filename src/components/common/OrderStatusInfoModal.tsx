"use client";

import React from "react";
import { Clock, CheckCircle2, ShoppingBag, Truck, Check, Radio } from "lucide-react";
import { ContextualInfoSheet } from "./ContextualInfoSheet";

interface OrderStatusInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  role?: "store" | "admin";
}

export function OrderStatusInfoModal({
  isOpen,
  onClose,
  role = "store",
}: OrderStatusInfoModalProps) {
  const statuses = [
    {
      title: "Active",
      badge: "In-Flight",
      badgeColor: "bg-[#0F2747] text-white",
      icon: ShoppingBag,
      desc:
        role === "store"
          ? "Combined queue of orders needing immediate shop action (Pending + Ready)."
          : "All in-flight orders currently requiring store packing or courier dispatch.",
    },
    {
      title: "Pending",
      badge: "Action Required",
      badgeColor: "bg-amber-100 text-amber-800",
      icon: Clock,
      desc:
        role === "store"
          ? "New customer order placed; awaiting your shop to accept & pack items."
          : "Customer checked out; awaiting store acceptance and bagging.",
    },
    {
      title: "Ready",
      badge: "Packed",
      badgeColor: "bg-emerald-100 text-emerald-800",
      icon: CheckCircle2,
      desc:
        role === "store"
          ? "Items packed & waiting at your till for customer QR scan or courier collection."
          : "Packed by store; customer notified that pickup or delivery is ready.",
    },
    {
      title: "Out for Delivery",
      badge: "En Route",
      badgeColor: "bg-blue-100 text-blue-800",
      icon: Truck,
      desc:
        role === "store"
          ? "Collected by courier; en route to customer doorstep."
          : "Dispatched courier en route with pocket card reader for doorstep payment.",
    },
    {
      title: "Completed",
      badge: "Settled",
      badgeColor: "bg-slate-100 text-slate-700",
      icon: Check,
      desc:
        role === "store"
          ? "Till QR scanned, payment collected, and groceries handed over."
          : "Order verified, payment confirmed, and transaction finalized.",
    },
    {
      title: "Live Sync",
      badge: "Real-Time",
      badgeColor: "bg-emerald-100 text-emerald-800",
      icon: Radio,
      desc:
        role === "store"
          ? "Instant till connection; automatically chimes when new customer orders arrive."
          : "Live order connection; updates automatically as store status changes.",
    },
  ];

  return (
    <ContextualInfoSheet
      isOpen={isOpen}
      onClose={onClose}
      title="Order Status Guide"
      subtitle="What each order lifecycle stage means"
      items={statuses}
      footnote="- orders automatically update across store till and customer screen via live database sync."
    />
  );
}
