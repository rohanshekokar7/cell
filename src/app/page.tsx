import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar, CheckCircle2, FileDown, MapPin, Quote } from "lucide-react";
import { areSubmissionsOpen, getEventConfig, getImportantDates } from "@/lib/event-config";
import { getSpeakers } from "@/lib/content";
import {
  LEGACY_ABOUT_BLOCKS,
  LEGACY_IMPACT_COUNTERS,
  LEGACY_STARTUP_INITIATIVES,
  LEGACY_TESTIMONIALS,
  LEGACY_VIDEOS,
  LEGACY_WHY_ATTEND_GROUPS,
} from "@/lib/legacy-content";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { CountdownBanner } from "@/components/home/CountdownBanner";
import {
  CompetitionsShowcase,
  EventMomentsCarousel,
  EventsShowcase,
} from "@/components/home/LegacySections";
import { SpeakersShowcase } from "@/components/speakers/SpeakersShowcase";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [event, dates, speakers] = await Promise.all([
    getEventConfig(),
    getImportantDates(),
    getSpeakers(),
  ]);

  const submissionState = areSubmissionsOpen(dates);
  const now = new Date();
  const nextMilestone = dates.find((d) => d.date && d.date > now) ?? dates[0];

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const eventJsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.gesName,
    description: `${event.gesName} — ${event.tagline}`,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    location: {
      "@type": "Place",
      name: event.venue,
      address: event.cityCountry,
    },
    organizer: {
      "@type": "Organization",
      name: "Entrepreneurship Cell, IIT Kharagpur",
      url: baseUrl,
    },
    subEvent: {
      "@type": "Event",
      name: event.conferenceName,
      description: event.conferenceScopeText,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(eventJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* 1. HERO */}
      <section
        data-section="hero"
        className="relative overflow-hidden bg-[var(--color-primary)] text-white"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20 motion-reduce:hidden"
        >
          <video
            autoPlay
            loop
            muted
            playsInline
            preload="none"
            className="h-full w-full object-cover"
          >
            <source src="/assets/legacy/earth.mp4" type="video/mp4" />
          </video>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(229,154,43,0.28),transparent_48%),linear-gradient(180deg,rgba(15,39,68,0.86)_0%,rgba(15,39,68,0.96)_100%)]"
        />

        <div className="relative mx-auto max-w-[var(--container-max)] px-4 sm:px-6 py-14 sm:py-20 lg:py-24">
          <div className="max-w-4xl">
            <Badge tone="accent" className="mb-4 tracking-wider">
              {event.tagline}
            </Badge>
            <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold uppercase leading-[1.1] tracking-tight text-white">
              {event.gesName}
            </h1>
            <p className="mt-4 text-base sm:text-xl text-slate-200 max-w-2xl">
              India&apos;s largest student-run entrepreneurial summit, alongside the {event.conferenceName}.
            </p>

            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm sm:text-base text-slate-100">
              <span className="inline-flex items-center gap-2">
                <Calendar className="h-4 w-4 text-[#fcd34d]" aria-hidden="true" />
                <strong className="text-white">{event.gesDatesText}</strong>
              </span>
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#fcd34d]" aria-hidden="true" />
                <span>{event.venue} · {event.cityCountry}</span>
              </span>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/register"
                className={buttonVariants({ variant: "accent", size: "lg" })}
              >
                REGISTER
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              {submissionState.open ? (
                <Link
                  href="/submission"
                  className={buttonVariants({ variant: "secondary", size: "lg" })}
                >
                  Submit Paper
                </Link>
              ) : (
                <Link
                  href={submissionState.nextRelevant?.targetRoute ?? "/submission"}
                  className={buttonVariants({ variant: "secondary", size: "lg" })}
                >
                  Submissions closed
                </Link>
              )}
              <a
                href={event.brochureUrl || "/api/brochure"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-[var(--radius-md)] border border-white/30 bg-white/10 px-5 py-3 text-base font-semibold text-white hover:bg-white/20 transition-colors min-h-[48px]"
              >
                <FileDown className="h-4 w-4 text-[#fcd34d]" aria-hidden="true" />
                Brochure PDF
              </a>
            </div>

            {nextMilestone ? (
              <CountdownBanner
                label={nextMilestone.label}
                targetIso={nextMilestone.date ? nextMilestone.date.toISOString() : null}
                displayDate={nextMilestone.displayDate}
                targetRoute={nextMilestone.targetRoute}
                timezone={event.timezone}
              />
            ) : null}
          </div>
        </div>
      </section>

      {/* 2. EVENT MOMENTS CAROUSEL */}
      <section
        data-section="event-moments"
        className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6 py-14 sm:py-18"
      >
        <div className="mb-8 space-y-2">
          <Badge tone="primary">EXPLORE HIGHLIGHTS FROM OUR EXCLUSIVE EVENTS</Badge>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-[var(--color-primary)]">
            EVENT MOMENTS
          </h2>
        </div>
        <EventMomentsCarousel />
      </section>

      {/* 3. VIDEO GALLERY */}
      <section
        data-section="video-gallery"
        className="bg-[var(--color-surface-muted)] border-y border-[var(--color-border)] py-14 sm:py-18"
      >
        <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6">
          <div className="mb-8 space-y-2">
            <Badge tone="accent">VIDEO GALLERY</Badge>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-[var(--color-primary)]">
              EXPERIENCE THE ENERGY AND INNOVATION OF GES
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {LEGACY_VIDEOS.map((vid) => (
              <Card key={vid.id} className="overflow-hidden">
                <div className="bg-[var(--color-primary)]">
                  <video
                    controls
                    preload="metadata"
                    playsInline
                    className="aspect-video w-full"
                    aria-label={vid.label}
                  >
                    <source src={vid.src} type="video/mp4" />
                  </video>
                </div>
                <CardHeader>
                  <h3 className="font-display text-lg font-bold text-[var(--color-primary)]">
                    {vid.label}
                  </h3>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 4. ABOUT GES (3 Audited Blocks) */}
      <section
        id="about"
        data-section="about"
        className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6 py-14 sm:py-18 space-y-10"
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {LEGACY_ABOUT_BLOCKS.map((block) => (
            <Card key={block.heading} className="overflow-hidden flex flex-col">
              <div className="relative aspect-[16/10] w-full bg-[var(--color-surface-muted)]">
                <Image
                  src={block.image}
                  alt={block.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-cover"
                  loading="lazy"
                />
              </div>
              <CardHeader className="space-y-2">
                <Badge tone="accent" className="w-fit">
                  {block.tag}
                </Badge>
                <h2 className="font-display text-2xl font-bold text-[var(--color-primary)]">
                  {block.heading}
                </h2>
              </CardHeader>
              <CardContent className="flex-1">
                <p className="text-sm sm:text-base text-[var(--color-ink-muted)] leading-relaxed">
                  {block.text}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* 5. WHY ATTEND GES? */}
      <section
        id="why-ges"
        data-section="why-ges"
        className="bg-[var(--color-surface-muted)] border-y border-[var(--color-border)] py-14 sm:py-18"
      >
        <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6 space-y-8">
          <div className="max-w-3xl space-y-2">
            <Badge tone="primary">ATTENTION - STARTUPS, STUDENTS AND FACULTY!</Badge>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-[var(--color-primary)]">
              WHY ATTEND GES?
            </h2>
            <p className="text-base text-[var(--color-ink-muted)]">
              Forge Long Term Bonds: Associate with E-Cell IIT Kharagpur for:
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {LEGACY_WHY_ATTEND_GROUPS.map((grp) => (
              <Card key={grp.group} className="h-full">
                <CardHeader>
                  <h3 className="font-display text-xl font-bold text-[var(--color-primary)]">
                    {grp.group}
                  </h3>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {grp.items.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-[var(--color-ink)]">
                        <CheckCircle2
                          className="h-4 w-4 text-[var(--color-secondary)] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 6. IMPACT COUNTERS */}
      <section
        id="impact"
        data-section="impact"
        className="bg-[var(--color-primary)] text-white py-12 sm:py-14"
      >
        <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {LEGACY_IMPACT_COUNTERS.map((counter) => (
              <div
                key={counter.label}
                className="rounded-[var(--radius-lg)] border border-white/15 bg-white/10 p-5 text-center"
              >
                <p className="font-display text-2xl sm:text-3xl font-bold text-[#fcd34d]">
                  {counter.value}
                </p>
                <p className="mt-1 text-xs font-semibold tracking-wider text-slate-200">
                  {counter.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. FOR STARTUPS */}
      <section
        id="startup-events"
        data-section="startup-events"
        className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6 py-14 sm:py-18 space-y-8"
      >
        <div className="space-y-2">
          <Badge tone="accent">FOR STARTUPS</Badge>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-[var(--color-primary)]">
            Startup Initiatives
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {LEGACY_STARTUP_INITIATIVES.map((ini) => (
            <Card key={ini.num} className="overflow-hidden flex flex-col">
              <div className="relative aspect-[16/10] w-full bg-[var(--color-surface-muted)]">
                <Image
                  src={ini.image}
                  alt={ini.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                  loading="lazy"
                />
              </div>
              <CardHeader className="space-y-1">
                <span className="font-mono text-xs font-bold text-[var(--color-accent-text)]">
                  {ini.num}
                </span>
                <h3 className="font-display text-xl font-bold text-[var(--color-primary)]">
                  {ini.title}
                </h3>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-[var(--color-ink-muted)] leading-relaxed">
                  {ini.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* 8. COMPETITIONS */}
      <section
        id="competitions"
        data-section="competitions"
        className="bg-[var(--color-surface-muted)] border-y border-[var(--color-border)] py-14 sm:py-18"
      >
        <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6 space-y-8">
          <div className="space-y-2">
            <Badge tone="primary">FLAGSHIP CHALLENGES</Badge>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-[var(--color-primary)]">
              COMPETITIONS
            </h2>
          </div>
          <CompetitionsShowcase />
        </div>
      </section>

      {/* 9. EVENTS */}
      <section
        id="events"
        data-section="events"
        className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6 py-14 sm:py-18 space-y-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <Badge tone="accent">SUMMIT FORMATS</Badge>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-[var(--color-primary)]">
              EVENTS
            </h2>
          </div>
          <Link
            href="/programme"
            className={buttonVariants({ variant: "outline", size: "md" })}
          >
            Full Programme
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <EventsShowcase />
      </section>

      {/* 10. PAST SPEAKERS */}
      <section
        id="speakers"
        data-section="speakers"
        className="bg-[var(--color-surface-muted)] border-y border-[var(--color-border)] py-14 sm:py-18"
      >
        <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <Badge tone="primary">SPEAKER LINEUP</Badge>
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-[var(--color-primary)]">
                PAST SPEAKERS
              </h2>
            </div>
            <Link
              href="/speakers"
              className={buttonVariants({ variant: "outline", size: "md" })}
            >
              View Directory
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <SpeakersShowcase speakers={speakers} />
        </div>
      </section>

      {/* 11. TESTIMONIALS */}
      <section
        data-section="testimonials"
        className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6 py-14 sm:py-18 space-y-8"
      >
        <div className="space-y-2">
          <Badge tone="accent">ENDORSEMENTS</Badge>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-[var(--color-primary)]">
            TESTIMONIALS
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {LEGACY_TESTIMONIALS.map((t) => (
            <Card key={t.author} className="flex flex-col justify-between">
              <CardHeader>
                <Quote className="h-6 w-6 text-[var(--color-accent-text)]" aria-hidden="true" />
              </CardHeader>
              <CardContent className="flex-1 space-y-4">
                <p className="text-sm sm:text-base text-[var(--color-ink)] leading-relaxed">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="pt-3 border-t border-[var(--color-border)]">
                  <p className="font-display font-bold text-[var(--color-primary)]">
                    {t.author}
                  </p>
                  <p className="text-xs font-medium text-[var(--color-ink-muted)]">
                    {t.role}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* 12. BOTTOM CTA */}
      <section
        id="cta"
        data-section="cta"
        className="bg-[var(--color-primary)] text-white py-14 sm:py-18"
      >
        <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6">
          <div className="rounded-[var(--radius-xl)] border border-white/15 bg-white/10 p-8 sm:p-12 max-w-4xl mx-auto text-center space-y-5">
            <Badge tone="accent">GES 2027 • 30 JAN – 1 FEB</Badge>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-white">
              Fostering the spirit of entrepreneurship in the campus and beyond.
            </h2>
            <p className="text-sm sm:text-base text-slate-200 max-w-2xl mx-auto leading-relaxed">
              Join us to inspire innovation, foster entrepreneurship, and create a future without limits through marquee keynotes, hands-on workshops, intimate fireside chats, and global networking.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                href="/register"
                className={buttonVariants({ variant: "accent", size: "lg" })}
              >
                REGISTER
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/conference"
                className={buttonVariants({ variant: "secondary", size: "lg" })}
              >
                Research Conference
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
