import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getEventConfig } from "@/lib/event-config";
import {
  getActiveAccommodationOptions,
  getActiveFeeCategories,
  getSessions,
} from "@/lib/content";
import { Badge } from "@/components/ui/badge";
import { ConferenceRegistrationForm } from "@/components/forms/ConferenceRegistrationForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Conference Registration",
  description:
    "Two-step registration for the GES 2027 Research Conference with live fee calculation.",
};

export default async function ConferenceRegisterPage() {
  const [event, feeCategories, accommodations, workshops, session] =
    await Promise.all([
      getEventConfig(),
      getActiveFeeCategories(),
      getActiveAccommodationOptions(),
      getSessions("WORKSHOP"),
      auth(),
    ]);

  const userProfile = session?.user?.id
    ? await prisma.user.findUnique({
        where: { id: session.user.id },
        select: {
          title: true,
          name: true,
          email: true,
          organisation: true,
          designation: true,
          city: true,
          country: true,
        },
      })
    : null;

  const workshopSeatSummary = workshops
    .filter((w) => w.seatLimit)
    .map((w) => `${w.seatLimit} seats`)
    .join(" / ");

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12 sm:py-16 space-y-8">
      <header className="space-y-3">
        <Badge tone="accent">Research Conference</Badge>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--color-primary)]">
          {event.conferenceName} — Registration
        </h1>
        <p className="text-base text-[var(--color-ink-muted)]">
          Complete Personal Info (Step 1) and Registration Info (Step 2) before checkout.
        </p>
      </header>

      <ConferenceRegistrationForm
        feeCategories={feeCategories}
        accommodations={accommodations}
        accommodationEnabled={event.accommodationEnabled}
        earlyBirdDeadlineIso={
          event.earlyBirdDeadline ? event.earlyBirdDeadline.toISOString() : null
        }
        supportedCurrencies={event.supportedCurrencies}
        workshopSeatSummary={workshopSeatSummary}
        prefill={userProfile}
      />
    </div>
  );
}
