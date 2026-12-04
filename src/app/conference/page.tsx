import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calendar, Clock, FileText, MapPin, Users } from "lucide-react";
import { getEventConfig } from "@/lib/event-config";
import { getActiveFeeCategories, getTopics } from "@/lib/content";
import { formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Research Conference",
  description:
    "Full discussion tracks, scope, key facts, and registration fees for the GES 2027 Research Conference.",
};

export default async function ConferencePage() {
  const [event, topics, feeCategories] = await Promise.all([
    getEventConfig(),
    getTopics(false),
    getActiveFeeCategories(),
  ]);

  return (
    <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6 py-12 sm:py-16 space-y-14">
      <header className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 space-y-4">
          <Badge tone="accent">Companion Scholarly Forum</Badge>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[var(--color-primary)]">
            {event.conferenceName}
          </h1>
          <p className="text-base sm:text-lg text-[var(--color-ink-muted)] leading-relaxed">
            {event.conferenceScopeText}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/submission" className={buttonVariants({ variant: "accent", size: "lg" })}>
              Submit Paper / Abstract
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/register/conference"
              className={buttonVariants({ variant: "primary", size: "lg" })}
            >
              Conference Registration
            </Link>
            <Link
              href="/policies/guidelines"
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              Author Guidelines
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-white p-6 space-y-4 shadow-[var(--shadow-sm)]">
          <h2 className="font-display text-xl font-bold text-[var(--color-primary)]">
            Conference Facts ({event.timezone})
          </h2>
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="inline-flex items-center gap-2 text-xs font-bold uppercase text-[var(--color-ink-muted)]">
                <Calendar className="h-4 w-4 text-[var(--color-primary)] shrink-0" aria-hidden="true" />
                Dates
              </dt>
              <dd className="pl-6 font-medium text-[var(--color-ink)]">{event.conferenceFactBlock.dates}</dd>
            </div>
            <div>
              <dt className="inline-flex items-center gap-2 text-xs font-bold uppercase text-[var(--color-ink-muted)]">
                <Clock className="h-4 w-4 text-[var(--color-primary)] shrink-0" aria-hidden="true" />
                Start Time
              </dt>
              <dd className="pl-6 font-medium text-[var(--color-ink)]">{event.conferenceFactBlock.startTime}</dd>
            </div>
            <div>
              <dt className="inline-flex items-center gap-2 text-xs font-bold uppercase text-[var(--color-ink-muted)]">
                <MapPin className="h-4 w-4 text-[var(--color-primary)] shrink-0" aria-hidden="true" />
                Venue
              </dt>
              <dd className="pl-6 font-medium text-[var(--color-ink)]">{event.conferenceFactBlock.venue}</dd>
            </div>
            <div>
              <dt className="inline-flex items-center gap-2 text-xs font-bold uppercase text-[var(--color-ink-muted)]">
                <Users className="h-4 w-4 text-[var(--color-primary)] shrink-0" aria-hidden="true" />
                Organisers
              </dt>
              <dd className="pl-6 font-medium text-[var(--color-ink)]">{event.conferenceFactBlock.organisers}</dd>
            </div>
          </dl>
        </div>
      </header>

      <section id="topics" className="space-y-6">
        <div>
          <Badge tone="primary" className="mb-2">
            Full Track List
          </Badge>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-[var(--color-primary)]">
            Discussion Topics &amp; Tracks
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[var(--color-ink-muted)]">
            Select any track below to start a paper, abstract, case study, or pitch deck submission.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {topics.map((topic) => (
            <Card key={topic.id} className="flex flex-col justify-between">
              <CardHeader className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone="accent">{topic.trackCode}</Badge>
                  {topic.featuredOnHome ? <Badge tone="info">Featured</Badge> : null}
                </div>
                <h3 className="font-display text-xl font-bold text-[var(--color-primary)]">
                  {topic.title}
                </h3>
              </CardHeader>
              <CardContent className="flex-1">
                <p className="text-sm text-[var(--color-ink-muted)] leading-relaxed">
                  {topic.description}
                </p>
              </CardContent>
              <CardFooter>
                <Link
                  href={`/submission?track=${encodeURIComponent(topic.slug)}`}
                  className={buttonVariants({ variant: "primary", size: "sm" })}
                >
                  Submit Abstract
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      </section>

      {feeCategories.length > 0 ? (
        <section className="rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-white p-6 sm:p-8 space-y-5">
          <div>
            <Badge tone="accent" className="mb-2">
              Registration Tiers
            </Badge>
            <h2 className="font-display text-2xl font-bold text-[var(--color-primary)]">
              Conference Fee Schedule
            </h2>
            <p className="text-sm text-[var(--color-ink-muted)] mt-1">
              Early-bird rates apply automatically until the Early Bird Deadline. Placeholder amounts editable in Admin.
            </p>
          </div>
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Conference Fee Schedule">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)] text-xs uppercase tracking-wider text-[var(--color-ink-muted)]">
                  <th className="py-3 pr-4">Category</th>
                  <th className="py-3 px-4">Early Bird (INR / USD)</th>
                  <th className="py-3 pl-4">Regular (INR / USD)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {feeCategories.map((cat) => (
                  <tr key={cat.id}>
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-[var(--color-primary)]">{cat.name}</p>
                      <p className="text-xs text-[var(--color-ink-muted)]">{cat.description}</p>
                    </td>
                    <td className="py-3 px-4 font-semibold text-[var(--color-ink)] whitespace-nowrap">
                      {formatCurrency(cat.earlyBirdInr, "INR")} / {formatCurrency(cat.earlyBirdUsd, "USD")}
                    </td>
                    <td className="py-3 pl-4 font-semibold text-[var(--color-ink)] whitespace-nowrap">
                      {formatCurrency(cat.regularInr, "INR")} / {formatCurrency(cat.regularUsd, "USD")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}
