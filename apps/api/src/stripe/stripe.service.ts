import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import Stripe from "stripe";

@Injectable()
export class StripeService {
  private client: Stripe | undefined;

  constructor(private readonly config: ConfigService) {}

  // Created on first use, so the API still serves products without a Stripe key.
  get stripe(): Stripe {
    const key = this.config.get<string>("STRIPE_SECRET_KEY");

    if (!key) {
      throw new Error(
        "STRIPE_SECRET_KEY is not set. Add your Stripe test key (sk_test_...) to apps/api/.env.",
      );
    }

    // This store is a demo: refuse live keys so no real card is ever charged.
    if (!/^(sk|rk)_test_/.test(key)) {
      throw new Error("STRIPE_SECRET_KEY must be a test-mode key (sk_test_...).");
    }

    this.client ??= new Stripe(key);
    return this.client;
  }
}
