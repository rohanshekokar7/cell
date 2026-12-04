import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calendar, FileText, Lock } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { areSubmissionsOpen, getEventConfig, getImportantDates } from "@/lib/event-config";
import { getTopics } from "@/lib/content";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { SubmissionForm } from "@/components/forms/SubmissionForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Paper Submission",
  description:
    "Important dates timeline and paper submission portal for the GES 2027 Research Conference.",
};

export default async function SubmissionPage({
  searchParams,
}: {
  searchParams: Promise<{ track?: string; edit?: string }>;
}) {
  const [{ track, edit }, event, dates, topics, session] = await Promise.all([
    searchParams,
    getEventConfig(),
    getImportantDates(),
    getTopics(false),
    auth(),
  ]);

  const timelineItems = dates.filter((d) => d.showOnTimeline);
  const submissionState = areSubmissionsOpen(dates);
  const matchedTrack = track
    ? topics.find((t) => t.slug === track)
    : undefined;

  let editData = null;
  if (edit && session?.user?.id) {
    const existing = await prisma.submission.findUnique({
      where: { id: edit },
      include: {
        coAuthors: { orderBy: { sortOrder: "asc" } },
        files: { orderBy: { uploadedAt: "desc" }, take: 1 },
      },
    });
    if (existing && existing.userId === session.user.id) {
      const latestFile = existing.files[0];
      editData = {
        id: existing.id,
        title: existing.title,
        topicId: existing.topicId,
        type: existing.type,
        abstract: existing.abstract,
        keywords: existing.keywords.join(", "),
        correspondingAuthorName: existing.correspondingAuthorName,
        correspondingAuthorEmail: existing.correspondingAuthorEmail,
        correspondingAuthorAffiliation: existing.correspondingAuthorAffiliation,
        coAuthors: existing.coAuthors.map((ca) => ({
          name: ca.name,
          email: ca.email,
          affiliation: ca.affiliation,
        })),
        fileName: latestFile?.fileName || "",
        fileUrl: latestFile?.fileUrl || "",
        storageKey: latestFile?.storageKey || "",
        mimeType: latestFile?.mimeType || "",
        sizeBytes: latestFile?.sizeBytes || 0,
      };
    }
  }

  const userRecord = session?.user?.id
    ? await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { name: true, email: true, organisation: true },
      })
    : null;

  return (
    <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6 py-12 sm:py-16 space-y-12">
      <header className="max-w-3xl space-y-3">
        <Badge tone="accent">Call for Papers</Badge>
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-[var(--color-primary)]">
          Paper &amp; Abstract Submission
        </h1>
        <p className="text-base sm:text-lg text-[var(--color-ink-muted)]">
          Review milestone deadlines ({event.timezone}), download the template in Author Guidelines, and submit your work.
        </p>
        <div className="pt-1 flex flex-wrap gap-3">
          <Link
            href="/policies/guidelines"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            Author Guidelines &amp; DOCX Template
          </Link>
        </div>
      </header>

      {/* Milestone Timeline */}
      <section aria-labelledby="timeline-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="timeline-heading" className="font-display text-2xl font-bold text-[var(--color-primary)]">
            Submission &amp; Conference Timeline
          </h2>
          <span className="text-xs font-semibold text-[var(--color-ink-muted)]">
            Timezone: {event.timezone}
          </span>
        </div>

        <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {timelineItems.map((item) => {
            const tone =
              item.status === "Open"
                ? "success"
                : item.status === "Closed"
                ? "danger"
                : "info";
            return (
              <li
                key={item.id}
                className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={tone}>{item.status}</Badge>
                    <span className="text-[11px] font-medium text-[var(--color-ink-muted)]">
                      {event.timezone}
                    </span>
                  </div>
                  <h3 className="font-semibold text-sm text-[var(--color-primary)]">
                    {item.label}
                  </h3>
                  {item.description ? (
                    <p className="text-xs text-[var(--color-ink-muted)]">
                      {item.description}
                    </p>
                  ) : null}
                </div>
                <p className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--color-ink)] pt-2 border-t border-[var(--color-border)]">
                  <Calendar className="h-4 w-4 text-[var(--color-accent-text)]" aria-hidden="true" />
                  {item.displayDate}
                </p>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Submission Form or Closed / Login Gate */}
      <section aria-label="Submission Portal">
        {!submissionState.open ? (
          <Card className="border-[var(--color-border-strong)] bg-[var(--color-surface-muted)]">
            <CardHeader>
              <Badge tone="danger" className="w-fit mb-2">
                Closed
              </Badge>
              <h2 className="font-display text-2xl font-bold text-[var(--color-primary)]">
                Submissions closed
              </h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-[var(--color-ink)]">
                The submission window has closed for this cycle.
                {submissionState.nextRelevant
                  ? ` Next key milestone: ${submissionState.nextRelevant.label} (${submissionState.nextRelevant.displayDate}).`
                  : ""}
              </p>
              <Link
                href={submissionState.nextRelevant?.targetRoute ?? "/register/conference"}
                className={buttonVariants({ variant: "primary" })}
              >
                {submissionState.nextRelevant?.label ?? "Proceed to Conference Registration"}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </CardContent>
          </Card>
        ) : !session?.user?.id ? (
          <Card>
            <CardHeader className="space-y-2">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-primary)] text-[#fcd34d]">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-display text-2xl font-bold text-[var(--color-primary)]">
                Sign in to Submit Your Paper
              </h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm sm:text-base text-[var(--color-ink-muted)]">
                Paper submissions require an account so you can track editorial status updates, view comments, and edit or withdraw your submission before the deadline.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/login?callbackUrl=/submission"
                  className={buttonVariants({ variant: "primary", size: "lg" })}
                >
                  Login to Submit
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/signup"
                  className={buttonVariants({ variant: "outline", size: "lg" })}
                >
                  Create Author Account
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          <SubmissionForm
            topics={topics}
            maxAbstractWords={event.maxAbstractWords}
            maxFileSizeMb={event.maxFileSizeMb}
            defaultTopicId={matchedTrack?.id}
            prefillAuthor={{
              name: userRecord?.name || session.user.name || "",
              email: userRecord?.email || session.user.email || "",
              affiliation: userRecord?.organisation || "",
            }}
            editData={editData}
          />
        )}
      </section>
    </div>
  );
}
