import { clearCart } from "lib/bazta/cart";
import { confirmOrderPayment } from "lib/bazta/orders";
import { NextRequest, NextResponse } from "next/server";

// Relative redirect: behind the proxy `request.url` is the container's own
// localhost:3000, and the browser resolves a relative Location against the
// address it is actually on.
function redirectTo(path: string) {
  return new NextResponse(null, { status: 307, headers: { Location: path } });
}

// Stripe redirects here after payment. The API checks the Stripe session and
// marks the order paid; then empty the cart and show the confirmation page.
export async function GET(request: NextRequest) {
  const orderId = request.nextUrl.searchParams.get("order");

  if (!orderId) return redirectTo("/cart");

  const order = await confirmOrderPayment(orderId);

  if (order.status === "PAID") await clearCart();

  return redirectTo(`/checkout/success?order=${encodeURIComponent(order.id)}`);
}
