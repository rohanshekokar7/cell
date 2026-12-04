import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { getEventConfig, getImportantDates } from "@/lib/event-config";
import { getActiveFeeCategories } from "@/lib/content";
import { formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Register",
  description:
    "Choose GES 2027 Summit Registration or GES 2027 Research Conference Registration.",
};

export default async function RegisterChoicePage() {
  const [event, dates, feeCategories] = await Promise.all([
    getEventConfig(),
    getImportantDates(),
    getActiveFeeCategories(),
  ]);

  const earlyBirdDate = dates.find((d) => d.kind === "EARLY_BIRD_DEADLINE");
  const now = new Date();
  const isEarlyBird = !event.earlyBirdDeadline || now <= event.earlyBirdDeadline;
  const minFee =
    feeCategories.length > 0
      ? Math.min(
          ...feeCategories.map((c) => (isEarlyBird ? c.earlyBirdInr : c.regularInr))
        )
      : null;

  return (
    <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6 py-12 sm:py-16 space-y-10">
      <header className="max-w-3xl space-y-3">
        <Badge tone="accent">Participant Registration</Badge>
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-[var(--color-primary)]">
          Choose Your Registration Track
        </h1>
        <p className="text-base sm:text-lg text-[var(--color-ink-muted)]">
          Register for the flagship {event.gesName} or complete the two-step registration for the {event.conferenceName}.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <Card className="border-2 border-[var(--color-primary)]/20 flex flex-col justify-between">
          <CardHeader className="space-y-2">
            <Badge tone="success">
              {event.gesPaymentEnabled ? "Paid Pass" : "Free Admission (Default)"}
            </Badge>
            <h2 className="font-display text-2xl font-bold text-[var(--color-primary)]">
              GES 2027 Summit Registration
            </h2>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-[var(--color-ink-muted)]">
            <p>
              Single-page registration for keynotes, founder panels, ecosystem sessions, and networking.
            </p>
            <ul className="space-y-2 text-[var(--color-ink)]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[var(--color-secondary)]" aria-hidden="true" />
                <span>Summit Dates: {event.gesDatesText} ({event.timezone})</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[var(--color-secondary)]" aria-hidden="true" />
                <span>Instant registration ID &amp; email confirmation</span>
              </li>
            </ul>
          </CardContent>
          <CardFooter>
            <Link
              href="/register/ges"
              className={buttonVariants({ variant: "primary", size: "lg" })}
            >
              Register for GES
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </CardFooter>
        </Card>

        <Card className="border-2 border-[var(--color-accent)]/60 flex flex-col justify-between">
          <CardHeader className="space-y-2">
            <Badge tone="accent">Two-Step Academic Registration</Badge>
            <h2 className="font-display text-2xl font-bold text-[var(--color-primary)]">
              Research Conference Registration
            </h2>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-[var(--color-ink-muted)]">
            <p>
              For presenters, academic delegates, doctoral scholars, and accompanying guests.
            </p>
            <ul className="space-y-2 text-[var(--color-ink)]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[var(--color-secondary)]" aria-hidden="true" />
                <span>
                  Early bird deadline: {earlyBirdDate?.displayDate ?? "[TBD]"}
                  {minFee !== null
                    ? ` · From ${formatCurrency(minFee, event.defaultCurrency)}`
                    : ""}
                </span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[var(--color-secondary)]" aria-hidden="true" />
                <span>Live fee calculation for 1–10 participants &amp; hosted Razorpay checkout</span>
              </li>
            </ul>
          </CardContent>
          <CardFooter>
            <Link
              href="/register/conference"
              className={buttonVariants({ variant: "accent", size: "lg" })}
            >
              Register for Conference
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
