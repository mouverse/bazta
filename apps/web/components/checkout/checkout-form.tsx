"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { OptionPicker } from "@/components/ui/option-picker";
import { Textarea } from "@/components/ui/textarea";
import { placeOrder, type CheckoutState } from "app/checkout/actions";
import { Loader2, Lock, TriangleAlert } from "lucide-react";
import { useActionState, useState } from "react";

const cities = [
  "Dubai",
  "Abu Dhabi",
  "Sharjah",
  "Ajman",
  "Umm Al Quwain",
  "Ras Al Khaimah",
  "Fujairah",
].map((city) => ({ value: city, label: city }));

export function CheckoutForm({ notice }: { notice?: string }) {
  const [state, formAction, pending] = useActionState<CheckoutState, FormData>(
    placeOrder,
    {},
  );
  const values = state.values ?? {};
  const errors = state.fieldErrors ?? {};
  const message = state.error ?? notice;

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      {message ? (
        <Alert variant="destructive">
          <TriangleAlert />
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      ) : null}

      <Field label="Full name" name="name" error={errors.name}>
        <Input
          id="name"
          name="name"
          autoComplete="name"
          defaultValue={values.name}
          aria-invalid={!!errors.name}
          className="h-11"
          required
        />
      </Field>

      <Field label="Phone" name="phone" error={errors.phone}>
        <Input
          id="phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="+971 50 123 4567"
          defaultValue={values.phone}
          aria-invalid={!!errors.phone}
          className="h-11"
          required
        />
      </Field>

      <Field label="Address" name="address" error={errors.address}>
        <Textarea
          id="address"
          name="address"
          autoComplete="street-address"
          placeholder="Building, street, area, apartment"
          defaultValue={values.address}
          aria-invalid={!!errors.address}
          rows={2}
          required
        />
      </Field>

      <Field label="City" name="city" error={errors.city}>
        <CityPicker
          // Remount after each submit so it shows what was sent back.
          key={values.city ?? "Dubai"}
          initial={values.city ?? "Dubai"}
          invalid={!!errors.city}
        />
      </Field>

      <Field label="Delivery notes (optional)" name="notes">
        <Textarea
          id="notes"
          name="notes"
          placeholder="Landmark, best time to call, ..."
          defaultValue={values.notes}
          rows={2}
        />
      </Field>

      <Button
        type="submit"
        size="lg"
        className="mt-1 h-12 w-full rounded-full text-base"
        disabled={pending}
      >
        {pending ? <Loader2 className="animate-spin" /> : null}
        {pending ? "Placing order…" : "Place order and pay"}
      </Button>
      <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
        <Lock className="size-3" /> You pay on the next page, secured by Stripe
      </p>
    </form>
  );
}

function CityPicker({
  initial,
  invalid,
}: {
  initial: string;
  invalid: boolean;
}) {
  const [city, setCity] = useState(initial);
  return (
    <OptionPicker
      variant="field"
      id="city"
      name="city"
      align="start"
      options={cities}
      value={city}
      onValueChange={setCity}
      invalid={invalid}
    />
  );
}

function Field({
  label,
  name,
  error,
  children,
}: {
  label: string;
  name: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={name}>{label}</Label>
      {children}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
