import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar, MapPin } from "lucide-react";
import { getEventConfig, getImportantDates } from "@/lib/event-config";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About",
  description:
    "Overview of Global Entrepreneurship Summit 2027 (GES 2027) and the companion GES 2027 Research Conference.",
};

export default async function AboutPage() {
  const [event, dates] = await Promise.all([getEventConfig(), getImportantDates()]);

  return (
    <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6 py-12 sm:py-16 space-y-14">
      <header className="max-w-3xl space-y-4">
        <Badge tone="accent">About the Summit &amp; Conference</Badge>
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-[var(--color-primary)]">
          {event.gesName} &amp; {event.conferenceName}
        </h1>
        <p className="text-base sm:text-lg text-[var(--color-ink-muted)] leading-relaxed">
          {event.tagline}
        </p>
        <div className="flex flex-wrap gap-5 pt-2 text-sm text-[var(--color-ink)]">
          <span className="inline-flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
            Dates: {event.gesDatesText} ({event.timezone})
          </span>
          <span className="inline-flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
            {event.venue}, {event.cityCountry}
          </span>
        </div>
      </header>

      <section id="ges" className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-center">
        <div className="lg:col-span-5 relative aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface-muted)]">
          <Image
            src={event.aboutGesImage || "/images/placeholders/about-ges.svg"}
            alt={event.aboutGesTitle}
            fill
            sizes="(max-width: 1024px) 100vw, 42vw"
            className="object-cover"
          />
        </div>
        <div className="lg:col-span-7 space-y-4">
          <Badge tone="primary">Flagship Summit</Badge>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--color-primary)]">
            {event.aboutGesTitle}
          </h2>
          <p className="text-base text-[var(--color-ink-muted)] leading-relaxed">
            {event.aboutGesText}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/register/ges" className={buttonVariants({ variant: "primary" })}>
              Register for GES
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/programme" className={buttonVariants({ variant: "outline" })}>
              View Programme
            </Link>
          </div>
        </div>
      </section>

      <section
        id="conference"
        className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-center border-t border-[var(--color-border)] pt-12"
      >
        <div className="lg:col-span-7 space-y-4 order-2 lg:order-1">
          <Badge tone="accent">Companion Research Forum</Badge>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--color-primary)]">
            {event.aboutConfTitle}
          </h2>
          <p className="text-base text-[var(--color-ink-muted)] leading-relaxed">
            {event.aboutConfText}
          </p>
          <p className="text-sm text-[var(--color-ink-muted)] leading-relaxed">
            {event.conferenceScopeText}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/conference" className={buttonVariants({ variant: "accent" })}>
              Conference Tracks
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/submission" className={buttonVariants({ variant: "secondary" })}>
              Submit Paper
            </Link>
          </div>
        </div>
        <div className="lg:col-span-5 relative aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] order-1 lg:order-2">
          <Image
            src={event.aboutConfImage || "/images/placeholders/about-conference.svg"}
            alt={event.aboutConfTitle}
            fill
            sizes="(max-width: 1024px) 100vw, 42vw"
            className="object-cover"
            loading="lazy"
          />
        </div>
      </section>

      {dates.length > 0 ? (
        <section className="rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-white p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold text-[var(--color-primary)] mb-4">
            Key Milestones ({event.timezone})
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {dates.map((d) => (
              <Link
                key={d.id}
                href={d.targetRoute}
                className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 hover:border-[var(--color-primary)] transition-colors"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-accent-text)]">
                    {d.status}
                  </span>
                  <span className="text-xs font-bold text-[var(--color-primary)]">
                    {d.displayDate}
                  </span>
                </div>
                <p className="font-semibold text-sm text-[var(--color-ink)]">{d.label}</p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
