"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Trophy } from "lucide-react";
import {
  LEGACY_COMPETITIONS,
  LEGACY_EVENTS_HIGHLIGHTS,
  LEGACY_POSTERS,
} from "@/lib/legacy-content";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { NativeDialog } from "@/components/ui/native-dialog";
import { cn } from "@/lib/utils";

export function EventMomentsCarousel() {
  const [index, setIndex] = React.useState(0);
  const [lightboxOpen, setLightboxOpen] = React.useState(false);

  const prev = () =>
    setIndex((i) => (i - 1 + LEGACY_POSTERS.length) % LEGACY_POSTERS.length);
  const next = () =>
    setIndex((i) => (i + 1) % LEGACY_POSTERS.length);

  const visibleIndices = [
    index,
    (index + 1) % LEGACY_POSTERS.length,
    (index + 2) % LEGACY_POSTERS.length,
  ];
  const activePoster = LEGACY_POSTERS[index];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous event moment"
            className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white text-[var(--color-primary)] hover:bg-[var(--color-surface-muted)] cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next event moment"
            className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white text-[var(--color-primary)] hover:bg-[var(--color-surface-muted)] cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
          <span className="ml-2 font-mono text-sm font-bold text-[var(--color-primary)]">
            {index + 1} / {LEGACY_POSTERS.length}
          </span>
        </div>

        <Link
          href="/gallery"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          View Gallery
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        {visibleIndices.map((posterIdx, slot) => {
          const poster = LEGACY_POSTERS[posterIdx];
          return (
            <button
              key={`${poster.index}-${slot}`}
              type="button"
              onClick={() => {
                setIndex(posterIdx);
                setLightboxOpen(true);
              }}
              className="group text-left rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white overflow-hidden shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)] transition-all cursor-pointer"
            >
              <div className="relative aspect-[4/5] w-full bg-[var(--color-surface-muted)]">
                <Image
                  src={poster.src}
                  alt={poster.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, 33vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:transform-none"
                  loading="lazy"
                />
              </div>
            </button>
          );
        })}
      </div>

      <NativeDialog
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        title={activePoster.alt}
        maxWidthClass="w-[min(94dvw,40rem)]"
      >
        <div className="space-y-4">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-surface-muted)]">
            <Image
              src={activePoster.src}
              alt={activePoster.alt}
              fill
              sizes="(max-width: 640px) 92vw, 560px"
              className="object-contain"
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-semibold text-[var(--color-ink-muted)]">
              {index + 1} / {LEGACY_POSTERS.length}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={prev}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3 text-xs font-semibold cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                Prev
              </button>
              <button
                type="button"
                onClick={next}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3 text-xs font-semibold cursor-pointer"
              >
                Next
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </NativeDialog>
    </div>
  );
}

export function CompetitionsShowcase() {
  const [selectedId, setSelectedId] = React.useState(LEGACY_COMPETITIONS[0].id);
  const active =
    LEGACY_COMPETITIONS.find((c) => c.id === selectedId) ?? LEGACY_COMPETITIONS[0];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
      <div className="lg:col-span-5 flex flex-col gap-3" role="tablist" aria-label="Competitions">
        {LEGACY_COMPETITIONS.map((comp) => {
          const isSelected = comp.id === active.id;
          return (
            <button
              key={comp.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedId(comp.id)}
              className={cn(
                "text-left rounded-[var(--radius-lg)] border p-4 transition-all cursor-pointer",
                isSelected
                  ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white shadow-[var(--shadow-md)]"
                  : "border-[var(--color-border)] bg-white text-[var(--color-ink)] hover:border-[var(--color-primary)]"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-lg font-bold">{comp.title}</span>
                <span
                  className={cn(
                    "text-xs font-semibold px-2 py-0.5 rounded-full",
                    isSelected
                      ? "bg-[#e59a2b] text-[#0f172a]"
                      : "bg-[var(--color-surface-muted)] text-[var(--color-accent-text)]"
                  )}
                >
                  {comp.badge}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <Card className="lg:col-span-7 overflow-hidden" role="tabpanel">
        <div className="relative aspect-[16/9] w-full bg-[var(--color-surface-muted)]">
          <Image
            src={active.image}
            alt={active.alt}
            fill
            sizes="(max-width: 1024px) 100vw, 58vw"
            className="object-cover"
            loading="lazy"
          />
        </div>
        <CardHeader className="space-y-2">
          <Badge tone="accent" className="w-fit">
            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
            {active.badge}
          </Badge>
          <h3 className="font-display text-2xl sm:text-3xl font-bold text-[var(--color-primary)]">
            {active.title}
          </h3>
        </CardHeader>
        <CardContent>
          <p className="text-sm sm:text-base text-[var(--color-ink-muted)] leading-relaxed">
            {active.description}
          </p>
        </CardContent>
        <CardFooter>
          <Link href="/register" className={buttonVariants({ variant: "accent" })}>
            Register to Compete
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}

export function EventsShowcase() {
  const [activeEvent, setActiveEvent] = React.useState<
    (typeof LEGACY_EVENTS_HIGHLIGHTS)[number] | null
  >(null);

  return (
    <>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {LEGACY_EVENTS_HIGHLIGHTS.map((ev) => (
          <Card key={ev.id} className="overflow-hidden flex flex-col justify-between">
            <div>
              <div className="relative aspect-[16/10] w-full bg-[var(--color-surface-muted)]">
                <Image
                  src={ev.image}
                  alt={ev.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                  loading="lazy"
                />
              </div>
              <CardHeader>
                <h3 className="font-display text-xl font-bold text-[var(--color-primary)]">
                  {ev.title}
                </h3>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-[var(--color-ink-muted)] leading-relaxed">
                  {ev.description}
                </p>
              </CardContent>
            </div>
            <CardFooter>
              <button
                type="button"
                onClick={() => setActiveEvent(ev)}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                READ MORE →
              </button>
            </CardFooter>
          </Card>
        ))}
      </div>

      <NativeDialog
        open={Boolean(activeEvent)}
        onClose={() => setActiveEvent(null)}
        title={activeEvent?.title ?? "Event Format"}
      >
        {activeEvent ? (
          <div className="space-y-4">
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-surface-muted)]">
              <Image
                src={activeEvent.image}
                alt={activeEvent.alt}
                fill
                sizes="(max-width: 768px) 92vw, 600px"
                className="object-cover"
              />
            </div>
            <p className="text-base text-[var(--color-ink)] leading-relaxed">
              {activeEvent.description}
            </p>
            <div className="flex flex-wrap gap-3 pt-2 border-t border-[var(--color-border)]">
              <Link href="/programme" className={buttonVariants({ variant: "primary" })}>
                View Full Programme
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/register" className={buttonVariants({ variant: "accent" })}>
                Register Now
              </Link>
            </div>
          </div>
        ) : null}
      </NativeDialog>
    </>
  );
}
