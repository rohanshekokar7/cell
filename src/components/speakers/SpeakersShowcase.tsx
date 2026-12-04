"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { SpeakerTag } from "@prisma/client";
import { ArrowRight, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { NativeDialog } from "@/components/ui/native-dialog";
import { cn } from "@/lib/utils";

export interface SpeakerCardItem {
  id: string;
  slug: string;
  name: string;
  designation: string;
  organisation: string;
  bio: string;
  photoUrl: string;
  roleTag: SpeakerTag;
  sessionTitle: string | null;
  sessions?: Array<{
    session: {
      id: string;
      title: string;
      kind: string;
      dateText: string;
      timeText: string;
      room: string;
    };
  }>;
}

const ROLE_LABELS: Record<SpeakerTag, string> = {
  KEYNOTE: "Keynote",
  PANEL_MEMBER: "Panel member",
  WORKSHOP_LEAD: "Workshop lead",
};

const ROLE_TONES: Record<SpeakerTag, "accent" | "primary" | "info"> = {
  KEYNOTE: "accent",
  PANEL_MEMBER: "primary",
  WORKSHOP_LEAD: "info",
};

export function SpeakersShowcase({
  speakers,
  showFilters = false,
}: {
  speakers: SpeakerCardItem[];
  showFilters?: boolean;
}) {
  const [selectedTag, setSelectedTag] = React.useState<"ALL" | SpeakerTag>("ALL");
  const [activeSpeaker, setActiveSpeaker] = React.useState<SpeakerCardItem | null>(null);

  const visibleSpeakers = React.useMemo(() => {
    if (selectedTag === "ALL") return speakers;
    return speakers.filter((s) => s.roleTag === selectedTag);
  }, [speakers, selectedTag]);

  return (
    <div>
      {showFilters ? (
        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter speakers by role">
          {(["ALL", "KEYNOTE", "PANEL_MEMBER", "WORKSHOP_LEAD"] as const).map((tag) => {
            const active = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedTag(tag)}
                className={cn(
                  "min-h-[40px] rounded-[var(--radius-pill)] border px-4 py-1.5 text-sm font-semibold transition-colors cursor-pointer",
                  active
                    ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                    : "border-[var(--color-border)] bg-white text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)]"
                )}
              >
                {tag === "ALL" ? "All Speakers" : ROLE_LABELS[tag]}
              </button>
            );
          })}
        </div>
      ) : null}

      {visibleSpeakers.length === 0 ? (
        <p className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-8 text-center text-[var(--color-ink-muted)]">
          No speakers match the selected filter yet.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleSpeakers.map((speaker) => (
            <button
              key={speaker.id}
              type="button"
              onClick={() => setActiveSpeaker(speaker)}
              className="group text-left rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white overflow-hidden shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)] hover:border-[var(--color-primary)] transition-all cursor-pointer flex flex-col"
            >
              <div className="relative aspect-square w-full bg-[var(--color-surface-muted)] overflow-hidden">
                <Image
                  src={speaker.photoUrl || "/images/placeholders/speaker-avatar.svg"}
                  alt={`${speaker.name}, ${speaker.designation} at ${speaker.organisation}`}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:transform-none"
                  loading="lazy"
                />
                <div className="absolute top-3 left-3">
                  <Badge tone={ROLE_TONES[speaker.roleTag]}>
                    {ROLE_LABELS[speaker.roleTag]}
                  </Badge>
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg font-bold text-[var(--color-primary)] group-hover:underline underline-offset-4">
                    {speaker.name}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-[var(--color-ink)]">
                    {speaker.designation}
                  </p>
                  <p className="text-sm text-[var(--color-ink-muted)]">
                    {speaker.organisation}
                  </p>
                </div>
                <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-accent-text)]">
                  View bio &amp; session <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      <NativeDialog
        open={Boolean(activeSpeaker)}
        onClose={() => setActiveSpeaker(null)}
        title={activeSpeaker?.name ?? "Speaker Profile"}
      >
        {activeSpeaker ? (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row gap-5 items-start">
              <div className="relative h-32 w-32 shrink-0 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface-muted)]">
                <Image
                  src={activeSpeaker.photoUrl || "/images/placeholders/speaker-avatar.svg"}
                  alt={activeSpeaker.name}
                  fill
                  sizes="128px"
                  className="object-cover"
                />
              </div>
              <div className="space-y-2">
                <Badge tone={ROLE_TONES[activeSpeaker.roleTag]}>
                  {ROLE_LABELS[activeSpeaker.roleTag]}
                </Badge>
                <p className="text-base font-semibold text-[var(--color-ink)]">
                  {activeSpeaker.designation}
                </p>
                <p className="text-sm text-[var(--color-ink-muted)]">
                  {activeSpeaker.organisation}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--color-ink-muted)]">
                Biography
              </h3>
              <p className="text-sm sm:text-base text-[var(--color-ink)] leading-relaxed">
                {activeSpeaker.bio}
              </p>
            </div>

            {(activeSpeaker.sessionTitle ||
              (activeSpeaker.sessions && activeSpeaker.sessions.length > 0)) ? (
              <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4 space-y-2">
                <h3 className="text-sm font-bold text-[var(--color-primary)] flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" aria-hidden="true" />
                  Featured Session
                </h3>
                {activeSpeaker.sessionTitle ? (
                  <p className="text-sm font-medium text-[var(--color-ink)]">
                    {activeSpeaker.sessionTitle}
                  </p>
                ) : null}
                {activeSpeaker.sessions?.map(({ session }) => (
                  <p key={session.id} className="text-xs text-[var(--color-ink-muted)]">
                    {session.title} · {session.dateText} · {session.timeText} · {session.room}
                  </p>
                ))}
              </div>
            ) : null}

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)]">
              <Link
                href={`/speakers/${activeSpeaker.slug}`}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-primary)] hover:underline underline-offset-4"
              >
                Open full speaker page <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/programme"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-accent-text)] hover:underline underline-offset-4"
              >
                Explore Programme <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        ) : null}
      </NativeDialog>
    </div>
  );
}
