import { Separator } from "@/components/ui/separator";
import { Logo } from "components/layout/logo";
import { SITE_NAME } from "lib/constants";
import { getCategories } from "lib/bazta";
import { CreditCard, RotateCcw, Truck } from "lucide-react";
import Link from "next/link";

const promises = [
  {
    icon: Truck,
    title: "Delivery in 3–7 days",
    text: "Track your parcel the whole way",
  },
  {
    icon: RotateCcw,
    title: "30-day returns",
    text: "Changed your mind? Send it back",
  },
  {
    icon: CreditCard,
    title: "Secure payment",
    text: "Card checkout handled by Stripe",
  },
];

export default async function Footer() {
  const categories = await getCategories();

  return (
    <footer className="mt-24 border-t bg-muted/30">
      <div className="mx-auto max-w-screen-2xl px-4 lg:px-6">
        <ul className="grid gap-6 border-b py-10 sm:grid-cols-3">
          {promises.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-background">
                <Icon className="size-5" />
              </span>
              <span>
                <span className="block text-sm font-semibold">{title}</span>
                <span className="text-sm text-muted-foreground">{text}</span>
              </span>
            </li>
          ))}
        </ul>

        <div className="grid gap-10 py-12 md:grid-cols-[1.5fr_1fr_1fr]">
          <div className="flex max-w-sm flex-col gap-4">
            <Logo />
            <p className="text-sm text-muted-foreground">
              Everyday products at fair prices, and lower member prices on
              everything.
            </p>
          </div>
          <nav aria-label="Shop">
            <h3 className="mb-3 text-sm font-semibold">Shop</h3>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              <li>
                <Link href="/search" className="hover:text-foreground">
                  All products
                </Link>
              </li>
              {categories.map((category) => (
                <li key={category.handle}>
                  <Link
                    href={`/search/${category.handle}`}
                    className="hover:text-foreground"
                  >
                    {category.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Your account">
            <h3 className="mb-3 text-sm font-semibold">Membership</h3>
            <p className="text-sm text-muted-foreground">
              Members pay the member price on every product. Turn membership on
              in your{" "}
              <Link href="/cart" className="text-foreground underline">
                cart
              </Link>
              .
            </p>
          </nav>
        </div>

        <Separator />
        <div className="flex flex-col gap-2 py-6 text-xs text-muted-foreground md:flex-row md:justify-between">
          <p>© {SITE_NAME}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
