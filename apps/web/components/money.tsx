"use client";

import NumberFlow from "@number-flow/react";

export function Money({
  amount,
  currencyCode,
  className,
}: {
  amount: number;
  currencyCode: string;
  className?: string;
}) {
  return (
    <NumberFlow
      className={className}
      value={amount}
      locales="en-US"
      format={{
        style: "currency",
        currency: currencyCode,
        currencyDisplay: "code",
      }}
    />
  );
}
