import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock, MapPin } from "lucide-react";
import { getSpeakerBySlug } from "@/lib/content";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";

export const dynamic = "force-dynamic";

const ROLE_LABELS = {
  KEYNOTE: "Keynote",
  PANEL_MEMBER: "Panel member",
  WORKSHOP_LEAD: "Workshop lead",
} as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const speaker = await getSpeakerBySlug(slug);
  if (!speaker) {
    return { title: "Speaker Not Found" };
  }
  return {
    title: speaker.name,
    description: `${speaker.name} — ${speaker.designation}, ${speaker.organisation}`,
  };
}

export default async function SpeakerDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const speaker = await getSpeakerBySlug(slug);
  if (!speaker) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6 py-12 sm:py-16 space-y-10">
      <div>
        <Link
          href="/speakers"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Speakers
        </Link>
      </div>

      <article className="rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-white p-6 sm:p-10 shadow-[var(--shadow-sm)]">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 items-start">
          <div className="md:col-span-4">
            <div className="relative aspect-square w-full overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface-muted)]">
              <Image
                src={speaker.photoUrl || "/images/placeholders/speaker-avatar.svg"}
                alt={speaker.name}
                fill
                sizes="(max-width: 768px) 100vw, 340px"
                className="object-cover"
              />
            </div>
          </div>

          <div className="md:col-span-8 space-y-5">
            <Badge tone="accent">{ROLE_LABELS[speaker.roleTag]}</Badge>
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--color-primary)]">
                {speaker.name}
              </h1>
              <p className="mt-2 text-lg font-semibold text-[var(--color-ink)]">
                {speaker.designation}
              </p>
              <p className="text-base text-[var(--color-ink-muted)]">
                {speaker.organisation}
              </p>
            </div>

            <div className="space-y-2 pt-2 border-t border-[var(--color-border)]">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--color-ink-muted)]">
                Biography
              </h2>
              <p className="text-base text-[var(--color-ink)] leading-relaxed">
                {speaker.bio}
              </p>
            </div>

            {(speaker.sessionTitle || speaker.sessions.length > 0) ? (
              <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-5 space-y-3">
                <h2 className="font-display text-lg font-bold text-[var(--color-primary)]">
                  Sessions
                </h2>
                {speaker.sessionTitle ? (
                  <p className="font-semibold text-[var(--color-ink)]">
                    {speaker.sessionTitle}
                  </p>
                ) : null}
                {speaker.sessions.map(({ session }) => (
                  <div
                    key={session.id}
                    className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-4 space-y-1.5"
                  >
                    <p className="font-semibold text-[var(--color-primary)]">
                      {session.title}
                    </p>
                    <div className="flex flex-wrap gap-4 text-xs text-[var(--color-ink-muted)]">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        {session.dateText}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {session.timeText}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        {session.room}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </article>
    </div>
  );
}
