"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Mail, Phone } from "lucide-react";
import {
  LEGACY_SPONSORS_CURRENT,
  LEGACY_SPONSORS_PREVIOUS,
  LEGACY_SPONSORSHIP_TEAM,
} from "@/lib/legacy-content";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function SponsorsClient() {
  const [tab, setTab] = React.useState<"current" | "previous">("current");
  const list =
    tab === "current" ? LEGACY_SPONSORS_CURRENT : LEGACY_SPONSORS_PREVIOUS;

  return (
    <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6 py-12 sm:py-16 space-y-14">
      <div className="space-y-4">
        <Link
          href="/"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          BACK TO SUMMIT
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <Badge tone="accent">PARTNERS</Badge>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-[var(--color-primary)]">
              {tab === "current" ? "Current Sponsors" : "Previous Sponsors"}
            </h1>
            <p className="text-base text-[var(--color-ink-muted)]">
              Explore the brands, institutions, and innovation partners powering the Global Entrepreneurship Summit.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Sponsor editions"
            className="inline-flex rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === "current"}
              onClick={() => setTab("current")}
              className={cn(
                "min-h-[40px] rounded-[var(--radius-md)] px-4 text-sm font-semibold cursor-pointer",
                tab === "current"
                  ? "bg-[var(--color-primary)] text-white"
                  : "text-[var(--color-ink)]"
              )}
            >
              GES 2027 (2026 Lineup)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "previous"}
              onClick={() => setTab("previous")}
              className={cn(
                "min-h-[40px] rounded-[var(--radius-md)] px-4 text-sm font-semibold cursor-pointer",
                tab === "previous"
                  ? "bg-[var(--color-primary)] text-white"
                  : "text-[var(--color-ink)]"
              )}
            >
              GES 2025 &amp; Earlier
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {list.map((sp, i) => (
          <Card key={`${sp.src}-${i}`} className="flex flex-col items-center justify-between p-4 text-center">
            <div className="relative h-20 w-full flex items-center justify-center">
              <Image
                src={sp.src}
                alt={sp.alt}
                width={180}
                height={80}
                className="max-h-16 w-auto object-contain"
                loading="lazy"
              />
            </div>
            <p className="mt-3 text-[11px] font-bold uppercase tracking-wider text-[var(--color-ink-muted)]">
              {sp.tier}
            </p>
          </Card>
        ))}
      </div>

      <section className="space-y-6 border-t border-[var(--color-border)] pt-12">
        <div className="space-y-2">
          <Badge tone="primary">GET IN TOUCH</Badge>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-[var(--color-primary)]">
            Sponsorship Inquiries
          </h2>
          <p className="text-base text-[var(--color-ink-muted)]">
            Connect with our team to explore partnership opportunities
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {LEGACY_SPONSORSHIP_TEAM.map((person) => (
            <Card key={person.email}>
              <CardHeader className="flex flex-row items-center gap-4 pb-3">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-[var(--color-border)] bg-[var(--color-surface-muted)]">
                  <Image
                    src={person.photo}
                    alt={person.name}
                    fill
                    sizes="64px"
                    className="object-cover"
                    loading="lazy"
                  />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-[var(--color-primary)]">
                    {person.name}
                  </h3>
                  <p className="text-xs font-bold uppercase text-[var(--color-accent-text)]">
                    {person.role}
                  </p>
                </div>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p className="text-xs text-[var(--color-ink-muted)]">{person.department}</p>
                <p className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-[var(--color-primary)] shrink-0" aria-hidden="true" />
                  <a href={`mailto:${person.email}`} className="text-[var(--color-primary)] hover:underline break-all">
                    {person.email}
                  </a>
                </p>
                <p className="flex items-center gap-2 text-[var(--color-ink)]">
                  <Phone className="h-4 w-4 text-[var(--color-primary)] shrink-0" aria-hidden="true" />
                  <span>{person.phone}</span>
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
