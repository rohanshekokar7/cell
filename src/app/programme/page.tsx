import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getEventConfig } from "@/lib/event-config";
import { getSessions } from "@/lib/content";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { SessionTabs } from "@/components/home/SessionTabs";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Programme",
  description:
    "Explore Panel Discussions, Keynote Sessions, and Workshops for GES 2027.",
};

export default async function ProgrammePage() {
  const [event, sessions] = await Promise.all([getEventConfig(), getSessions()]);

  return (
    <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6 py-12 sm:py-16 space-y-12">
      <header className="max-w-3xl space-y-4">
        <Badge tone="accent">Summit &amp; Conference Schedule</Badge>
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-[var(--color-primary)]">
          Programme
        </h1>
        <p className="text-base sm:text-lg text-[var(--color-ink-muted)]">
          Browse plenary keynotes, moderated panel discussions, and interactive workshops. Workshop interest can be selected during Conference Registration (no separate booking required).
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <Link href="/register" className={buttonVariants({ variant: "accent" })}>
            Register Now
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link href="/speakers" className={buttonVariants({ variant: "outline" })}>
            Meet the Speakers
          </Link>
        </div>
        <p className="text-xs text-[var(--color-ink-muted)]">
          Dates: {event.gesDatesText} · Venue: {event.venue} · Timezone: {event.timezone}
        </p>
      </header>

      <SessionTabs sessions={sessions} />
    </div>
  );
}
