import { clearCart } from "lib/bazta/cart";
import { confirmOrderPayment } from "lib/bazta/orders";
import { NextRequest, NextResponse } from "next/server";

// Stripe redirects here after payment. The API checks the Stripe session and
// marks the order paid; then empty the cart and show the confirmation page.
export async function GET(request: NextRequest) {
  const orderId = request.nextUrl.searchParams.get("order");

  if (!orderId) {
    return NextResponse.redirect(new URL("/cart", request.url));
  }

  const order = await confirmOrderPayment(orderId);

  if (order.status === "PAID") await clearCart();

  return NextResponse.redirect(
    new URL(
      `/checkout/success?order=${encodeURIComponent(order.id)}`,
      request.url,
    ),
  );
}
