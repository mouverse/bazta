"use client";

import type { Cart } from "@bazta/types";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { Money } from "components/money";
import { BadgePercent } from "lucide-react";
import { useId, useTransition } from "react";
import { updateMembership } from "./actions";

export function MembershipToggle({
  cart,
  setMember,
}: {
  cart: Cart;
  setMember: (isMember: boolean) => void;
}) {
  const [, startTransition] = useTransition();
  const id = useId();

  const onChange = (isMember: boolean) =>
    startTransition(async () => {
      setMember(isMember);
      await updateMembership(isMember);
    });

  return (
    <label
      htmlFor={id}
      className={cn(
        "flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors",
        cart.isMember ? "border-member bg-member-soft" : "hover:bg-muted/50",
      )}
    >
      <span
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-full",
          cart.isMember
            ? "bg-member text-member-foreground"
            : "bg-muted text-muted-foreground",
        )}
      >
        <BadgePercent className="size-5" />
      </span>
      <span className="flex grow flex-col gap-0.5">
        <span className="text-sm font-semibold">
          {cart.isMember ? "You're a member" : "Become a member"}
        </span>
        <span className="text-xs text-muted-foreground">
          {cart.isMember ? (
            <>
              Saving{" "}
              <Money
                className="font-semibold text-member"
                amount={cart.memberSavings}
                currencyCode={cart.currencyCode}
              />{" "}
              with member prices.
            </>
          ) : cart.memberSavings > 0 ? (
            <>
              Save{" "}
              <Money
                className="font-semibold text-member"
                amount={cart.memberSavings}
                currencyCode={cart.currencyCode}
              />{" "}
              on this order with member prices.
            </>
          ) : (
            "Members pay the lower member price on every product."
          )}
        </span>
      </span>
      <Switch
        id={id}
        checked={cart.isMember}
        onCheckedChange={onChange}
        aria-label="Become a member"
        className="mt-1 data-[state=checked]:bg-member"
      />
    </label>
  );
}
