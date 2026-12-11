import {
  Baby,
  BatteryCharging,
  CookingPot,
  Dumbbell,
  Headphones,
  House,
  LayoutGrid,
  PawPrint,
  Sparkles,
  SprayCan,
  Watch,
  type LucideIcon,
} from "lucide-react";

// One icon per catalogue category handle; unknown handles get a grid.
const icons: Record<string, LucideIcon> = {
  kitchen: CookingPot,
  "personal-care": Sparkles,
  electronics: Headphones,
  fitness: Dumbbell,
  "baby-kids": Baby,
  household: House,
  "phone-power": BatteryCharging,
  "watches-sunglasses": Watch,
  fragrances: SprayCan,
  pets: PawPrint,
};

export const categoryIcon = (handle: string): LucideIcon =>
  icons[handle] ?? LayoutGrid;
