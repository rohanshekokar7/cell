"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { COUNTRIES, DIAL_CODES, HONORIFIC_TITLES } from "@/lib/countries";
import {
  conferenceRegistrationSchema,
  conferenceStep1Schema,
  type ConferenceRegistrationInput,
} from "@/lib/schemas/registration";
import { calculateConferenceFee } from "@/lib/pricing";
import { formatCurrency } from "@/lib/utils";
import { trackEvent } from "@/lib/analytics";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { TurnstileField } from "@/components/ui/turnstile-field";

interface FeeCategoryItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  earlyBirdInr: number;
  regularInr: number;
  earlyBirdUsd: number;
  regularUsd: number;
}

interface AccommodationItem {
  id: string;
  slug: string;
  name: string;
  nights: number;
  roomType: string;
  priceInr: number;
  priceUsd: number;
}

interface PrefillUser {
  title?: string | null;
  name?: string | null;
  email?: string | null;
  organisation?: string | null;
  designation?: string | null;
  city?: string | null;
  country?: string | null;
}

const INTERESTED_IN_OPTIONS = [
  "Oral Presentation",
  "Poster Presentation",
  "Delegate",
  "Sponsor",
  "Student",
  "Other",
] as const;

export function ConferenceRegistrationForm({
  feeCategories,
  accommodations,
  accommodationEnabled,
  earlyBirdDeadlineIso,
  supportedCurrencies,
  workshopSeatSummary,
  prefill,
}: {
  feeCategories: FeeCategoryItem[];
  accommodations: AccommodationItem[];
  accommodationEnabled: boolean;
  earlyBirdDeadlineIso: string | null;
  supportedCurrencies: string[];
  workshopSeatSummary: string;
  prefill?: PrefillUser | null;
}) {
  const router = useRouter();
  const [step, setStep] = React.useState<1 | 2>(1);
  const [serverError, setServerError] = React.useState<{
    message: string;
    duplicate?: boolean;
  } | null>(null);

  const validTitle = HONORIFIC_TITLES.includes(
    (prefill?.title || "") as (typeof HONORIFIC_TITLES)[number]
  )
    ? (prefill?.title as (typeof HONORIFIC_TITLES)[number])
    : "Dr.";

  const currencies = supportedCurrencies.filter(
    (c): c is "INR" | "USD" => c === "INR" || c === "USD"
  );
  const defaultCurrency = currencies[0] ?? "INR";

  const form = useForm<ConferenceRegistrationInput>({
    resolver: zodResolver(conferenceRegistrationSchema) as never,
    defaultValues: {
      title: validTitle,
      fullName: prefill?.name || "",
      email: prefill?.email || "",
      phoneCountryCode: "+91",
      phoneNumber: "",
      organisation: prefill?.organisation || "",
      designation: prefill?.designation || "",
      city: prefill?.city || "",
      country: prefill?.country || "India",
      participationType: "Participant",
      sessionInterests: [],
      howDidYouHear: "",
      consentGiven: undefined as unknown as true,
      interestedIn: ["Delegate"],
      billingAddress: "",
      paymentMethod: "Razorpay Hosted Checkout",
      currency: defaultCurrency,
      participantCount: 1,
      feeCategoryId: feeCategories[0]?.id || "",
      accommodationOptionId: "",
      termsAccepted: undefined as unknown as true,
      turnstileToken: "",
    },
  });

  const {
    register,
    watch,
    setValue,
    getValues,
    setError,
    clearErrors,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  const watchedFeeCategoryId = watch("feeCategoryId");
  const watchedCurrency = watch("currency");
  const watchedCount = watch("participantCount");
  const watchedAccId = watch("accommodationOptionId");

  const selectedCategory =
    feeCategories.find((c) => c.id === watchedFeeCategoryId) ?? feeCategories[0];
  const selectedAccommodation =
    accommodations.find((a) => a.id === watchedAccId) ?? null;

  const earlyBirdDate = earlyBirdDeadlineIso ? new Date(earlyBirdDeadlineIso) : null;
  const feeBreakdown = selectedCategory
    ? calculateConferenceFee({
        category: selectedCategory,
        currency: watchedCurrency || "INR",
        participantCount: Number(watchedCount || 1),
        earlyBirdDeadline: earlyBirdDate,
        accommodation: selectedAccommodation,
        accommodationEnabled,
      })
    : null;

  const handleNextStep = () => {
    setServerError(null);
    const current = getValues();
    const check = conferenceStep1Schema.safeParse(current);
    if (!check.success) {
      clearErrors();
      const fieldErrors = check.error.flatten().fieldErrors;
      for (const [key, messages] of Object.entries(fieldErrors)) {
        if (messages?.[0]) {
          setError(key as keyof ConferenceRegistrationInput, {
            type: "manual",
            message: messages[0],
          });
        }
      }
      return;
    }
    clearErrors();
    trackEvent("form_step", {
      path: "/register/conference",
      step: "step_1_to_step_2",
    });
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onSubmit = async (values: ConferenceRegistrationInput) => {
    setServerError(null);
    trackEvent("registration_submit", {
      path: "/register/conference",
      step: "conference_submit",
    });
    try {
      const res = await fetch("/api/registrations/conference", {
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
      router.push(`/register/conference/checkout/${data.id}`);
    } catch {
      setServerError({
        message: "Network error while saving registration. Your form entries are preserved.",
      });
    }
  };

  const sessionOptions = [
    { value: "Panel Discussion", label: "Panel Discussion" },
    { value: "Keynote Session", label: "Keynote Session" },
    {
      value: "Workshop",
      label: workshopSeatSummary
        ? `Workshop (${workshopSeatSummary} — interest only, no separate booking)`
        : "Workshop (interest only)",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Step Indicator */}
      <nav aria-label="Registration steps" className="flex items-center gap-3">
        <div
          className={
            step === 1
              ? "flex-1 rounded-[var(--radius-md)] border-2 border-[var(--color-primary)] bg-white p-3 text-sm font-bold text-[var(--color-primary)]"
              : "flex-1 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-3 text-sm font-medium text-[var(--color-ink-muted)]"
          }
        >
          1. Personal Info
        </div>
        <div
          className={
            step === 2
              ? "flex-1 rounded-[var(--radius-md)] border-2 border-[var(--color-primary)] bg-white p-3 text-sm font-bold text-[var(--color-primary)]"
              : "flex-1 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-3 text-sm font-medium text-[var(--color-ink-muted)]"
          }
        >
          2. Registration Info &amp; Fee
        </div>
      </nav>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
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

        {step === 1 ? (
          <Card>
            <CardHeader>
              <h2 className="font-display text-2xl font-bold text-[var(--color-primary)]">
                Step 1: Personal Info
              </h2>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <Label htmlFor="conf-title" required>
                    Title
                  </Label>
                  <Select id="conf-title" {...register("title")}>
                    {HONORIFIC_TITLES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="sm:col-span-3">
                  <Label htmlFor="conf-fullname" required>
                    Full Name
                  </Label>
                  <Input
                    id="conf-fullname"
                    aria-invalid={Boolean(errors.fullName)}
                    {...register("fullName")}
                  />
                  {errors.fullName ? (
                    <p className="mt-1 text-xs font-medium text-[#b91c1c]">
                      {errors.fullName.message}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="conf-email" required>
                    Email Address (verified by confirmation email)
                  </Label>
                  <Input
                    id="conf-email"
                    type="email"
                    aria-invalid={Boolean(errors.email)}
                    {...register("email")}
                  />
                  {errors.email ? (
                    <p className="mt-1 text-xs font-medium text-[#b91c1c]">
                      {errors.email.message}
                    </p>
                  ) : null}
                </div>

                <div>
                  <Label htmlFor="conf-phone" required>
                    Phone with Country Code
                  </Label>
                  <div className="flex gap-2">
                    <Select
                      id="conf-phone-code"
                      aria-label="Country dial code"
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
                      id="conf-phone"
                      type="tel"
                      placeholder="9876543210"
                      aria-invalid={Boolean(errors.phoneNumber)}
                      {...register("phoneNumber")}
                    />
                  </div>
                  {errors.phoneNumber ? (
                    <p className="mt-1 text-xs font-medium text-[#b91c1c]">
                      {errors.phoneNumber.message}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="conf-org" required>
                    Organisation / Institution
                  </Label>
                  <Input
                    id="conf-org"
                    aria-invalid={Boolean(errors.organisation)}
                    {...register("organisation")}
                  />
                  {errors.organisation ? (
                    <p className="mt-1 text-xs font-medium text-[#b91c1c]">
                      {errors.organisation.message}
                    </p>
                  ) : null}
                </div>
                <div>
                  <Label htmlFor="conf-desig">
                    Designation or Year of Study (optional)
                  </Label>
                  <Input id="conf-desig" {...register("designation")} />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="conf-city">City (optional)</Label>
                  <Input id="conf-city" {...register("city")} />
                </div>
                <div>
                  <Label htmlFor="conf-country" required>
                    Country
                  </Label>
                  <Select id="conf-country" {...register("country")}>
                    {COUNTRIES.map((c) => (
                      <option key={c.code} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <Label htmlFor="conf-ptype" required>
                    Participation Type
                  </Label>
                  <Select id="conf-ptype" {...register("participationType")}>
                    <option value="Participant">Participant</option>
                    <option value="Student">Student</option>
                    <option value="Speaker">Speaker</option>
                    <option value="Other">Other</option>
                  </Select>
                </div>
              </div>

              <fieldset className="space-y-2">
                <legend className="text-sm font-semibold text-[var(--color-ink)]">
                  Session Interests (optional)
                </legend>
                <div className="space-y-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-3.5">
                  {sessionOptions.map((opt) => (
                    <label key={opt.value} className="flex items-start gap-2.5 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        value={opt.value}
                        className="mt-1 h-4 w-4"
                        {...register("sessionInterests")}
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div>
                <Label htmlFor="conf-hear">How did you hear about us? (optional)</Label>
                <Input id="conf-hear" placeholder="Academic network, LinkedIn, Partner institution..." {...register("howDidYouHear")} />
              </div>

              <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4">
                <label className="flex items-start gap-3 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    className="mt-1 h-4 w-4 shrink-0"
                    aria-invalid={Boolean(errors.consentGiven)}
                    {...register("consentGiven")}
                  />
                  <span>
                    I consent to my details being processed per the{" "}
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

              <div className="flex justify-end">
                <Button type="button" variant="primary" size="lg" onClick={handleNextStep}>
                  Next
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <Card className="lg:col-span-8">
              <CardHeader>
                <h2 className="font-display text-2xl font-bold text-[var(--color-primary)]">
                  Step 2: Registration Info
                </h2>
              </CardHeader>
              <CardContent className="space-y-5">
                <fieldset className="space-y-2">
                  <legend className="text-sm font-semibold text-[var(--color-ink)]">
                    Interested In <span className="text-[#b91c1c]">*</span>
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-3.5">
                    {INTERESTED_IN_OPTIONS.map((item) => (
                      <label key={item} className="flex items-center gap-2 text-sm cursor-pointer">
                        <input
                          type="checkbox"
                          value={item}
                          className="h-4 w-4"
                          {...register("interestedIn")}
                        />
                        <span>{item}</span>
                      </label>
                    ))}
                  </div>
                  {errors.interestedIn ? (
                    <p className="text-xs font-medium text-[#b91c1c]">
                      {errors.interestedIn.message}
                    </p>
                  ) : null}
                </fieldset>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="conf-cat" required>
                      Registration Category
                    </Label>
                    <Select id="conf-cat" {...register("feeCategoryId")}>
                      {feeCategories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="conf-count" required>
                      Number of Participants (1 to 10)
                    </Label>
                    <Select id="conf-count" {...register("participantCount", { valueAsNumber: true })}>
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="conf-currency" required>
                      Currency
                    </Label>
                    <Select id="conf-currency" {...register("currency")}>
                      {(currencies.length > 0 ? currencies : ["INR"]).map((cur) => (
                        <option key={cur} value={cur}>
                          {cur}
                        </option>
                      ))}
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="conf-paymethod" required>
                      Payment Method
                    </Label>
                    <Select id="conf-paymethod" {...register("paymentMethod")}>
                      <option value="Razorpay Hosted Checkout">
                        Razorpay Hosted Checkout (UPI / Cards / Netbanking)
                      </option>
                    </Select>
                  </div>
                </div>

                {accommodationEnabled ? (
                  <div>
                    <Label htmlFor="conf-acc">Accommodation (optional)</Label>
                    <Select id="conf-acc" {...register("accommodationOptionId")}>
                      <option value="">None</option>
                      {accommodations.map((acc) => (
                        <option key={acc.id} value={acc.id}>
                          {acc.name} —{" "}
                          {formatCurrency(
                            watchedCurrency === "USD" ? acc.priceUsd : acc.priceInr,
                            watchedCurrency || "INR"
                          )}
                        </option>
                      ))}
                    </Select>
                  </div>
                ) : null}

                <div>
                  <Label htmlFor="conf-billing">Billing Address (optional)</Label>
                  <Textarea id="conf-billing" rows={2} {...register("billingAddress")} />
                </div>

                <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4">
                  <label className="flex items-start gap-3 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      className="mt-1 h-4 w-4 shrink-0"
                      aria-invalid={Boolean(errors.termsAccepted)}
                      {...register("termsAccepted")}
                    />
                    <span>
                      I agree to the{" "}
                      <Link
                        href="/policies/terms"
                        target="_blank"
                        className="font-semibold text-[var(--color-primary)] underline"
                      >
                        Terms &amp; Conditions
                      </Link>
                      .
                    </span>
                  </label>
                  {errors.termsAccepted ? (
                    <p className="mt-1.5 text-xs font-medium text-[#b91c1c]">
                      {errors.termsAccepted.message}
                    </p>
                  ) : null}
                </div>

                <TurnstileField onToken={(t) => setValue("turnstileToken", t)} />

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="md"
                    onClick={() => setStep(1)}
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    Go to Personal Info
                  </Button>
                  <Button type="submit" variant="accent" size="lg" disabled={isSubmitting}>
                    {isSubmitting ? "Preparing Checkout..." : "Proceed to Payment"}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Live Fee Summary */}
            <aside className="lg:col-span-4 rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-white p-6 space-y-4 shadow-[var(--shadow-sm)]">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-lg font-bold text-[var(--color-primary)]">
                  Fee Summary
                </h3>
                {feeBreakdown?.isEarlyBird ? (
                  <Badge tone="success">Early Bird Rate</Badge>
                ) : (
                  <Badge tone="neutral">Regular Rate</Badge>
                )}
              </div>

              {feeBreakdown && selectedCategory ? (
                <dl className="space-y-2.5 text-sm">
                  <div className="flex justify-between gap-2">
                    <dt className="text-[var(--color-ink-muted)]">Category</dt>
                    <dd className="font-semibold text-right">{selectedCategory.name}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[var(--color-ink-muted)]">Unit Fee</dt>
                    <dd className="font-semibold">
                      {formatCurrency(feeBreakdown.unitFee, feeBreakdown.currency)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[var(--color-ink-muted)]">
                      Participants ({watchedCount || 1})
                    </dt>
                    <dd className="font-semibold">
                      {formatCurrency(
                        feeBreakdown.participantsSubtotal,
                        feeBreakdown.currency
                      )}
                    </dd>
                  </div>
                  {accommodationEnabled ? (
                    <div className="flex justify-between gap-2">
                      <dt className="text-[var(--color-ink-muted)]">Accommodation</dt>
                      <dd className="font-semibold">
                        {formatCurrency(
                          feeBreakdown.accommodationFee,
                          feeBreakdown.currency
                        )}
                      </dd>
                    </div>
                  ) : null}
                  <div className="pt-3 border-t border-[var(--color-border)] flex justify-between gap-2 text-base font-bold text-[var(--color-primary)]">
                    <dt>Total Payable</dt>
                    <dd data-testid="live-total-fee">
                      {formatCurrency(feeBreakdown.totalAmount, feeBreakdown.currency)}
                    </dd>
                  </div>
                </dl>
              ) : null}
            </aside>
          </div>
        )}
      </form>
    </div>
  );
}
