import type { CartLine } from "@bazta/types";
import { create } from "zustand";

// Open state for the overlays that live in the layout (cart sheet, search),
// so any component can open them without prop drilling.
type UiState = {
  cartOpen: boolean;
  searchOpen: boolean;
  /** Increments to replay the cart button's bump. */
  cartBump: number;
  /** The line just removed from the cart, offered back with "Undo". */
  removedLine: CartLine | null;
  setCartOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  bumpCart: () => void;
  setRemovedLine: (line: CartLine | null) => void;
};

export const useUi = create<UiState>((set) => ({
  cartOpen: false,
  searchOpen: false,
  cartBump: 0,
  removedLine: null,
  setCartOpen: (cartOpen) => set({ cartOpen }),
  setSearchOpen: (searchOpen) => set({ searchOpen }),
  bumpCart: () => set((s) => ({ cartBump: s.cartBump + 1 })),
  setRemovedLine: (removedLine) => set({ removedLine }),
}));
