import "server-only";

import type {
  CreateOrderInput,
  CreateOrderResult,
  Order,
} from "@bazta/types";

// Orders live in the NestJS API (apps/api), which stores them in Postgres and
// talks to Stripe. Unlike products there is no local fallback, so checkout
// needs BAZTA_API_URL.

/** An error the API returned on purpose (validation, stock), safe to show. */
export class OrderError extends Error {}

function apiUrl(path: string): string {
  const base = process.env.BAZTA_API_URL?.replace(/\/$/, "");
  if (!base) {
    throw new Error(
      "BAZTA_API_URL is not set. Point it at the NestJS API (e.g. http://localhost:4000) in apps/web/.env.local.",
    );
  }
  return `${base}${path}`;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(apiUrl(path), {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
    cache: "no-store",
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as {
      message?: string | string[];
    } | null;

    // 4xx messages are written for customers (sold out, invalid phone, ...).
    if (res.status < 500 && body?.message) {
      throw new OrderError(
        Array.isArray(body.message) ? body.message.join(". ") : body.message,
      );
    }
    throw new Error(`Bazta API ${path} failed with ${res.status}`);
  }

  return res.json() as Promise<T>;
}

export function createOrder(input: CreateOrderInput) {
  return request<CreateOrderResult>("/orders", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function getOrder(id: string): Promise<Order | undefined> {
  try {
    return await request<Order>(`/orders/${encodeURIComponent(id)}`);
  } catch (e) {
    if (e instanceof OrderError) return undefined;
    throw e;
  }
}

/** Asks the API to check the order's Stripe session and mark it paid. */
export function confirmOrderPayment(id: string) {
  return request<Order>(`/orders/${encodeURIComponent(id)}/confirm-payment`, {
    method: "POST",
  });
}
