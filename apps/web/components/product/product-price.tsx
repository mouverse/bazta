import type { Product } from "@bazta/types";
import Price from "components/price";
import { cn } from "@/lib/utils";

type Priced = Pick<Product, "regularPrice" | "memberPrice" | "currencyCode">;

export function ProductPrice({
  product,
  size = "sm",
  className,
}: {
  product: Priced;
  size?: "sm" | "lg";
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <Price
        className={cn(
          "font-semibold tabular-nums",
          size === "lg" ? "text-2xl" : "text-sm",
        )}
        amount={product.regularPrice}
        currencyCode={product.currencyCode}
      />
      <span
        className={cn(
          "inline-flex w-fit items-center gap-1.5 rounded-full bg-member-soft font-medium text-member",
          size === "lg" ? "px-3 py-1 text-base" : "px-2 py-0.5 text-xs",
        )}
      >
        <span className="opacity-80">Member</span>
        <Price
          className="font-semibold tabular-nums"
          amount={product.memberPrice}
          currencyCode={product.currencyCode}
        />
      </span>
    </div>
  );
}
