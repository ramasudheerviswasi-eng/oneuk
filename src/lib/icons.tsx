import React from "react";
import {
  Milk,
  Egg,
  Wheat,
  Coffee,
  Package,
  Apple,
  Carrot,
  Croissant,
  Droplet,
  CupSoda,
  Store,
  ShoppingBag,
  LucideIcon,
} from "lucide-react";

export function getCategoryIcon(iconName: string, className = "w-5 h-5"): React.ReactNode {
  const iconMap: Record<string, LucideIcon> = {
    milk: Milk,
    egg: Egg,
    wheat: Wheat,
    bread: Wheat,
    coffee: Coffee,
    tea: Coffee,
    package: Package,
    apple: Apple,
    banana: Apple,
    carrot: Carrot,
    croissant: Croissant,
    droplet: Droplet,
    water: Droplet,
    "cup-soda": CupSoda,
    store: Store,
    bag: ShoppingBag,
  };

  const IconComponent = iconMap[iconName.toLowerCase()] || Package;
  return <IconComponent className={className} />;
}
