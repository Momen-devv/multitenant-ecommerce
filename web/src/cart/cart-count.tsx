'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';
import type { StoreCart } from './api';

const CartCount = createContext<{
  count: number;
  update: (cart: StoreCart) => void;
} | null>(null);

export function CartCountProvider({
  initialQuantities,
  children,
}: {
  initialQuantities: Record<string, number>;
  children: ReactNode;
}) {
  const [quantities, setQuantities] = useState(initialQuantities);

  function update({ storeId, items }: StoreCart) {
    const quantity = items.reduce((count, item) => count + item.quantity, 0);
    setQuantities((current) => ({ ...current, [storeId]: quantity }));
  }

  const count = Object.values(quantities).reduce(
    (sum, quantity) => sum + quantity,
    0,
  );
  return (
    <CartCount.Provider value={{ count, update }}>
      {children}
    </CartCount.Provider>
  );
}

export function useCartCount() {
  const context = useContext(CartCount);
  if (!context) throw new Error('Cart count requires the storefront layout.');
  return context;
}
