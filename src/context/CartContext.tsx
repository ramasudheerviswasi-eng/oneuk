"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export interface CartItem {
  inventoryId: string;
  masterProductId: string;
  name: string;
  brand: string;
  packSize: string;
  price: number;
  categoryIcon: string;
  imageUrl?: string | null;
  storeId: string;
  storeName: string;
  storeAddress: string;
  storeLogoUrl?: string | null;
  distanceMiles: number;
  quantity: number;
}

export interface StoreCartGroup {
  storeId: string;
  storeName: string;
  storeAddress: string;
  distanceMiles: number;
  items: CartItem[];
  subtotal: number;
}

interface CartContextType {
  items: CartItem[];
  totalItemCount: number;
  grandTotal: number;
  storeGroups: StoreCartGroup[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addItem: (item: Omit<CartItem, "quantity">) => void;
  removeItem: (inventoryId: string) => void;
  updateQuantity: (inventoryId: string, quantity: number) => void;
  clearCart: () => void;
  getItemQuantity: (inventoryId: string) => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Restore cart from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("oneuk_cart");
    if (saved) {
      try {
        setItems(JSON.parse(saved));
      } catch {
        // Fall through
      }
    }
  }, []);

  const saveItems = (newItems: CartItem[]) => {
    setItems(newItems);
    localStorage.setItem("oneuk_cart", JSON.stringify(newItems));
  };

  const addItem = (item: Omit<CartItem, "quantity">) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.inventoryId === item.inventoryId);
      let updated: CartItem[];
      if (existing) {
        updated = prev.map((i) =>
          i.inventoryId === item.inventoryId ? { ...i, quantity: i.quantity + 1 } : i
        );
      } else {
        updated = [...prev, { ...item, quantity: 1 }];
      }
      localStorage.setItem("oneuk_cart", JSON.stringify(updated));
      return updated;
    });
  };

  const removeItem = (inventoryId: string) => {
    setItems((prev) => {
      const updated = prev.filter((i) => i.inventoryId !== inventoryId);
      localStorage.setItem("oneuk_cart", JSON.stringify(updated));
      return updated;
    });
  };

  const updateQuantity = (inventoryId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(inventoryId);
      return;
    }

    setItems((prev) => {
      const updated = prev.map((i) =>
        i.inventoryId === inventoryId ? { ...i, quantity } : i
      );
      localStorage.setItem("oneuk_cart", JSON.stringify(updated));
      return updated;
    });
  };

  const clearCart = () => {
    setItems([]);
    localStorage.removeItem("oneuk_cart");
  };

  const getItemQuantity = (inventoryId: string) => {
    const found = items.find((i) => i.inventoryId === inventoryId);
    return found ? found.quantity : 0;
  };

  // Group items by store for transparent multi-store split display
  const storeGroups: StoreCartGroup[] = React.useMemo(() => {
    const map = new Map<string, StoreCartGroup>();

    items.forEach((item) => {
      if (!map.has(item.storeId)) {
        map.set(item.storeId, {
          storeId: item.storeId,
          storeName: item.storeName,
          storeAddress: item.storeAddress,
          distanceMiles: item.distanceMiles,
          items: [],
          subtotal: 0,
        });
      }

      const group = map.get(item.storeId)!;
      group.items.push(item);
      group.subtotal += Number(item.price) * item.quantity;
    });

    return Array.from(map.values());
  }, [items]);

  const totalItemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const grandTotal = items.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        totalItemCount,
        grandTotal,
        storeGroups,
        isCartOpen,
        setIsCartOpen,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        getItemQuantity,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
