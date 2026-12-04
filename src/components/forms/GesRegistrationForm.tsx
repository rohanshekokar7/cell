"use client";

import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { COUNTRIES, DIAL_CODES, HONORIFIC_TITLES } from "@/lib/countries";
import {
  gesRegistrationSchema,
  type GesRegistrationInput,
} from "@/lib/schemas/registration";
import { trackEvent } from "@/lib/analytics";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/input";
import { TurnstileField } from "@/components/ui/turnstile-field";

interface PrefillUser {
  title?: string | null;
  name?: string | null;
  email?: string | null;
  organisation?: string | null;
  city?: string | null;
  country?: string | null;
}

export function GesRegistrationForm({
  eventName,
  prefill,
}: {
  eventName: string;
  prefill?: PrefillUser | null;
}) {
  const [serverError, setServerError] = React.useState<{
    message: string;
    duplicate?: boolean;
  } | null>(null);
  const [success, setSuccess] = React.useState<{
    registrationCode: string;
    status: string;
  } | null>(null);

  const validTitle = HONORIFIC_TITLES.includes(
    (prefill?.title || "") as (typeof HONORIFIC_TITLES)[number]
  )
    ? (prefill?.title as (typeof HONORIFIC_TITLES)[number])
    : "Dr.";

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<GesRegistrationInput>({
    resolver: zodResolver(gesRegistrationSchema),
    defaultValues: {
      title: validTitle,
      fullName: prefill?.name || "",
      email: prefill?.email || "",
      phoneCountryCode: "+91",
      phoneNumber: "",
      organisation: prefill?.organisation || "",
      city: prefill?.city || "",
      country: prefill?.country || "India",
      consentGiven: undefined as unknown as true,
      turnstileToken: "",
    },
  });

  const onSubmit = async (values: GesRegistrationInput) => {
    setServerError(null);
    trackEvent("registration_submit", { path: "/register/ges", step: "ges_submit" });
    try {
      const res = await fetch("/api/registrations/ges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError({
          message: data.error || "Unable to complete registration.",
          duplicate: Boolean(data.duplicate),
        });
        return;
      }
      setSuccess({
        registrationCode: data.registrationCode,
        status: data.status,
      });
    } catch {
      setServerError({
        message: "Network error while submitting. Your entered information is preserved.",
      });
    }
  };

  if (success) {
    return (
      <Card className="border-[#a7f3d0] bg-[var(--color-success-bg)]">
        <CardHeader>
          <div className="flex items-center gap-2 text-[var(--color-success-ink)] font-bold text-xl">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            GES Registration Confirmed
          </div>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-[var(--color-ink)]">
          <p>
            You are registered for <strong>{eventName}</strong>. A confirmation email has been dispatched to your email address.
          </p>
          <div className="rounded-[var(--radius-md)] border border-[#a7f3d0] bg-white p-4">
            <p className="text-xs uppercase font-bold text-[var(--color-ink-muted)]">
              Registration ID
            </p>
            <p className="font-mono text-xl font-bold text-[var(--color-primary)] mt-1">
              {success.registrationCode}
            </p>
            <p className="text-xs text-[var(--color-ink-muted)] mt-1">
              Status: {success.status}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/account" className={buttonVariants({ variant: "primary" })}>
              View in My Account
            </Link>
            <Link href="/" className={buttonVariants({ variant: "outline" })}>
              Back to Home
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <h2 className="font-display text-2xl font-bold text-[var(--color-primary)]">
          Participant Details
        </h2>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          {serverError ? (
            <div
              role="alert"
              className="rounded-[var(--radius-md)] border border-[#fecaca] bg-[var(--color-danger-bg)] p-4 text-sm font-medium text-[var(--color-danger-ink)] space-y-2"
            >
              <p>{serverError.message}</p>
              {serverError.duplicate ? (
                <Link
                  href="/login?callbackUrl=/account"
                  className="inline-block font-bold underline text-[var(--color-primary)]"
                >
                  Sign in to My Account
                </Link>
              ) : null}
            </div>
          ) : null}

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="ges-title" required>
                Title
              </Label>
              <Select
                id="ges-title"
                aria-invalid={Boolean(errors.title)}
                {...register("title")}
              >
                {HONORIFIC_TITLES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
              {errors.title ? (
                <p className="mt-1 text-xs font-medium text-[#b91c1c]">{errors.title.message}</p>
              ) : null}
            </div>

            <div className="sm:col-span-3">
              <Label htmlFor="ges-fullname" required>
                Full Name
              </Label>
              <Input
                id="ges-fullname"
                autoComplete="name"
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={errors.fullName ? "ges-fullname-err" : undefined}
                {...register("fullName")}
              />
              {errors.fullName ? (
                <p id="ges-fullname-err" className="mt-1 text-xs font-medium text-[#b91c1c]">
                  {errors.fullName.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="ges-email" required>
                Email Address
              </Label>
              <Input
                id="ges-email"
                type="email"
                autoComplete="email"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "ges-email-err" : undefined}
                {...register("email")}
              />
              {errors.email ? (
                <p id="ges-email-err" className="mt-1 text-xs font-medium text-[#b91c1c]">
                  {errors.email.message}
                </p>
              ) : null}
            </div>

            <div>
              <Label htmlFor="ges-phone" required>
                Phone Number
              </Label>
              <div className="flex gap-2">
                <Select
                  id="ges-phone-code"
                  aria-label="Phone country code"
                  className="w-32 shrink-0"
                  {...register("phoneCountryCode")}
                >
                  {DIAL_CODES.map((d) => (
                    <option key={`${d.code}-${d.label}`} value={d.code}>
                      {d.label}
                    </option>
                  ))}
                </Select>
                <Input
                  id="ges-phone"
                  type="tel"
                  autoComplete="tel-national"
                  placeholder="9876543210"
                  aria-invalid={Boolean(errors.phoneNumber)}
                  aria-describedby={errors.phoneNumber ? "ges-phone-err" : undefined}
                  {...register("phoneNumber")}
                />
              </div>
              {errors.phoneNumber ? (
                <p id="ges-phone-err" className="mt-1 text-xs font-medium text-[#b91c1c]">
                  {errors.phoneNumber.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="ges-org">Company / Organisation (optional)</Label>
              <Input id="ges-org" autoComplete="organization" {...register("organisation")} />
            </div>
            <div>
              <Label htmlFor="ges-city">City (optional)</Label>
              <Input id="ges-city" autoComplete="address-level2" {...register("city")} />
            </div>
            <div>
              <Label htmlFor="ges-country" required>
                Country
              </Label>
              <Select
                id="ges-country"
                aria-invalid={Boolean(errors.country)}
                {...register("country")}
              >
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </Select>
              {errors.country ? (
                <p className="mt-1 text-xs font-medium text-[#b91c1c]">{errors.country.message}</p>
              ) : null}
            </div>
          </div>

          <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4">
            <label className="flex items-start gap-3 text-sm text-[var(--color-ink)] cursor-pointer">
              <input
                type="checkbox"
                className="mt-1 h-4 w-4 shrink-0"
                aria-invalid={Boolean(errors.consentGiven)}
                {...register("consentGiven")}
              />
              <span>
                I consent to the collection and processing of my registration details in accordance with the{" "}
                <Link
                  href="/policies/privacy"
                  target="_blank"
                  className="font-semibold text-[var(--color-primary)] underline"
                >
                  Privacy Policy
                </Link>
                .
              </span>
            </label>
            {errors.consentGiven ? (
              <p className="mt-1.5 text-xs font-medium text-[#b91c1c]">
                {errors.consentGiven.message}
              </p>
            ) : null}
          </div>

          <TurnstileField onToken={(t) => setValue("turnstileToken", t)} />

          <Button type="submit" variant="primary" size="lg" disabled={isSubmitting}>
            {isSubmitting ? "Submitting..." : "Complete GES Registration"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
