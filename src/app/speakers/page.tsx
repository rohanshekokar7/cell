import type { Metadata } from "next";
import { getSpeakers } from "@/lib/content";
import { Badge } from "@/components/ui/badge";
import { SpeakersShowcase } from "@/components/speakers/SpeakersShowcase";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Speakers",
  description:
    "Keynote speakers, panel members, and workshop leads for Global Entrepreneurship Summit 2027.",
};

export default async function SpeakersPage() {
  const speakers = await getSpeakers();

  return (
    <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6 py-12 sm:py-16 space-y-10">
      <header className="max-w-3xl space-y-3">
        <Badge tone="accent">Speaker Directory</Badge>
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-[var(--color-primary)]">
          Summit &amp; Conference Speakers
        </h1>
        <p className="text-base sm:text-lg text-[var(--color-ink-muted)]">
          Filter by role tag or select any speaker card to read their biography and assigned sessions. Placeholder entries can be managed in Admin.
        </p>
      </header>

      <SpeakersShowcase speakers={speakers} showFilters />
    </div>
  );
}
