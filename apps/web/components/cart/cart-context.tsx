"use client";

import type { Cart, CartLine, Product } from "@bazta/types";
import { buildCart } from "lib/bazta/pricing";
import React, {
  createContext,
  use,
  useContext,
  useMemo,
  useOptimistic,
} from "react";

type UpdateType = "plus" | "minus" | "delete";

type CartAction =
  | {
      type: "UPDATE_ITEM";
      payload: { sku: string; updateType: UpdateType };
    }
  | {
      type: "ADD_ITEM";
      payload: { product: Product };
    }
  | {
      type: "SET_MEMBER";
      payload: { isMember: boolean };
    };

type CartContextType = {
  cartPromise: Promise<Cart>;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

type LineInput = Pick<CartLine, "sku" | "quantity" | "product">;

function updateLine(line: CartLine, updateType: UpdateType): LineInput | null {
  if (updateType === "delete") return null;

  const quantity =
    updateType === "plus" ? line.quantity + 1 : line.quantity - 1;
  if (quantity <= 0) return null;

  return { ...line, quantity: Math.min(quantity, line.product.stock) };
}

function cartReducer(state: Cart, action: CartAction): Cart {
  switch (action.type) {
    case "UPDATE_ITEM": {
      const { sku, updateType } = action.payload;
      const lines = state.lines
        .map((line) => (line.sku === sku ? updateLine(line, updateType) : line))
        .filter(Boolean) as LineInput[];

      return buildCart(lines, state.isMember, state.currencyCode);
    }
    case "ADD_ITEM": {
      const { product } = action.payload;
      if (product.stock === 0) return state;

      const existing = state.lines.find((line) => line.sku === product.sku);
      const lines: LineInput[] = existing
        ? state.lines.map((line) =>
            line.sku === product.sku
              ? {
                  ...line,
                  quantity: Math.min(line.quantity + 1, product.stock),
                }
              : line,
          )
        : [...state.lines, { sku: product.sku, quantity: 1, product }];

      return buildCart(lines, state.isMember, state.currencyCode);
    }
    case "SET_MEMBER":
      return buildCart(
        state.lines,
        action.payload.isMember,
        state.currencyCode,
      );
    default:
      return state;
  }
}

export function CartProvider({
  children,
  cartPromise,
}: {
  children: React.ReactNode;
  cartPromise: Promise<Cart>;
}) {
  return (
    <CartContext.Provider value={{ cartPromise }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }

  const initialCart = use(context.cartPromise);
  const [optimisticCart, updateOptimisticCart] = useOptimistic(
    initialCart,
    cartReducer,
  );

  const updateCartItem = (sku: string, updateType: UpdateType) => {
    updateOptimisticCart({
      type: "UPDATE_ITEM",
      payload: { sku, updateType },
    });
  };

  const addCartItem = (product: Product) => {
    updateOptimisticCart({ type: "ADD_ITEM", payload: { product } });
  };

  const setMember = (isMember: boolean) => {
    updateOptimisticCart({ type: "SET_MEMBER", payload: { isMember } });
  };

  return useMemo(
    () => ({
      cart: optimisticCart,
      updateCartItem,
      addCartItem,
      setMember,
    }),
    [optimisticCart],
  );
}
