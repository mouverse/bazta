import clsx from "clsx";

// Fixed locale so server and client render the same string.
const formatters = new Map<string, Intl.NumberFormat>();
export const formatPrice = (amount: number | string, currencyCode: string) => {
  let formatter = formatters.get(currencyCode);
  if (!formatter) {
    formatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currencyCode,
      currencyDisplay: "code",
    });
    formatters.set(currencyCode, formatter);
  }
  return formatter.format(Number(amount)).replace(/ /, " ");
};

const Price = ({
  amount,
  className,
  currencyCode = "AED",
}: {
  amount: number | string;
  className?: string;
  currencyCode: string;
} & React.ComponentProps<"span">) => (
  <span className={clsx(className)}>{formatPrice(amount, currencyCode)}</span>
);

export default Price;
