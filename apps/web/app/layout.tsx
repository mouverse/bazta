import { CartProvider } from "components/cart/cart-context";
import { CartSheet } from "components/cart/cart-sheet";
import Footer from "components/layout/footer";
import { Navbar } from "components/layout/navbar";
import { ScrollReset } from "components/layout/scroll-reset";
import { Providers } from "components/providers";
import { getCart } from "lib/bazta/cart";
import { SITE_NAME } from "lib/constants";
import { baseUrl } from "lib/url";
import { Geist } from "next/font/google";
import { ReactNode } from "react";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export const metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  robots: {
    follow: true,
    index: true,
  },
};

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  // Don't await the cart, pass the Promise to the context provider.
  const cart = getCart();

  return (
    <html lang="en" className={geist.variable} suppressHydrationWarning>
      <body className="flex min-h-dvh flex-col font-sans antialiased selection:bg-member-soft">
        <Providers>
          <CartProvider cartPromise={cart}>
            <Navbar />
            <ScrollReset />
            {/* Grows to fill short pages, so the footer sits on the bottom edge. */}
            <main className="grow">{children}</main>
            <Footer />
            <CartSheet />
          </CartProvider>
        </Providers>
      </body>
    </html>
  );
}
