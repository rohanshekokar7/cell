import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [
    speakerCount,
    topicCount,
    sessionCount,
    galleryCount,
    dateCount,
    submissionCount,
    gesRegCount,
    confRegCount,
    capturedPayments,
    analyticsCounts,
    recentLogs,
  ] = await Promise.all([
    prisma.speaker.count(),
    prisma.topic.count(),
    prisma.session.count(),
    prisma.galleryImage.count(),
    prisma.importantDate.count(),
    prisma.submission.count(),
    prisma.registration.count({ where: { eventType: "GES" } }),
    prisma.registration.count({ where: { eventType: "CONFERENCE" } }),
    prisma.payment.aggregate({
      where: { status: "CAPTURED" },
      _sum: { amount: true },
    }),
    prisma.analyticsEvent.groupBy({
      by: ["eventName"],
      _count: { _all: true },
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { actor: { select: { email: true } } },
    }),
  ]);

  const metrics = [
    { label: "GES Registrations", value: String(gesRegCount), href: "/admin/registrations" },
    { label: "Conference Registrations", value: String(confRegCount), href: "/admin/registrations" },
    { label: "Paper Submissions", value: String(submissionCount), href: "/admin/submissions" },
    {
      label: "Captured Revenue",
      value: formatCurrency(capturedPayments._sum.amount ?? 0, "INR"),
      href: "/admin/registrations",
    },
    { label: "Speakers", value: String(speakerCount), href: "/admin/speakers" },
    { label: "Discussion Topics", value: String(topicCount), href: "/admin/topics" },
    { label: "Programme Sessions", value: String(sessionCount), href: "/admin/sessions" },
    { label: "Gallery Images", value: String(galleryCount), href: "/admin/gallery" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((m) => (
          <Link key={m.label} href={m.href} className="block group">
            <Card className="h-full hover:border-[var(--color-primary)] transition-colors">
              <CardHeader className="pb-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]">
                  {m.label}
                </p>
              </CardHeader>
              <CardContent>
                <p className="font-display text-2xl sm:text-3xl font-bold text-[var(--color-primary)] group-hover:underline">
                  {m.value}
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <Badge tone="accent" className="mb-1">
              Quick Operations
            </Badge>
            <h2 className="font-display text-xl font-bold text-[var(--color-primary)]">
              Manage Content &amp; Operations
            </h2>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <Link
              href="/admin/submissions"
              className="rounded-[var(--radius-md)] border border-[var(--color-border)] p-3.5 hover:bg-[var(--color-surface-muted)]"
            >
              <p className="font-semibold text-[var(--color-primary)]">Review Submissions</p>
              <p className="text-xs text-[var(--color-ink-muted)] mt-1">
                Inspect files, update status, comment, and export CSV.
              </p>
            </Link>
            <Link
              href="/admin/registrations"
              className="rounded-[var(--radius-md)] border border-[var(--color-border)] p-3.5 hover:bg-[var(--color-surface-muted)]"
            >
              <p className="font-semibold text-[var(--color-primary)]">Manage Registrations</p>
              <p className="text-xs text-[var(--color-ink-muted)] mt-1">
                Search, edit, cancel, resend confirmation, export CSV.
              </p>
            </Link>
            <Link
              href="/admin/dates"
              className="rounded-[var(--radius-md)] border border-[var(--color-border)] p-3.5 hover:bg-[var(--color-surface-muted)]"
            >
              <p className="font-semibold text-[var(--color-primary)]">
                Key Dates ({dateCount})
              </p>
              <p className="text-xs text-[var(--color-ink-muted)] mt-1">
                Update deadline bar &amp; submission milestones.
              </p>
            </Link>
            <Link
              href="/admin/fees"
              className="rounded-[var(--radius-md)] border border-[var(--color-border)] p-3.5 hover:bg-[var(--color-surface-muted)]"
            >
              <p className="font-semibold text-[var(--color-primary)]">Fees &amp; Early Bird</p>
              <p className="text-xs text-[var(--color-ink-muted)] mt-1">
                Configure fee tiers, currencies, and accommodation flags.
              </p>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <Badge tone="info" className="mb-1">
              Privacy-Friendly Telemetry &amp; Audit
            </Badge>
            <h2 className="font-display text-xl font-bold text-[var(--color-primary)]">
              Analytics &amp; Recent Activity
            </h2>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="flex flex-wrap gap-2">
              {analyticsCounts.length === 0 ? (
                <span className="text-[var(--color-ink-muted)]">No analytics events recorded yet.</span>
              ) : (
                analyticsCounts.map((row) => (
                  <Badge key={row.eventName} tone="neutral">
                    {row.eventName}: {row._count._all}
                  </Badge>
                ))
              )}
            </div>

            <div className="space-y-2 border-t border-[var(--color-border)] pt-3">
              <p className="font-semibold text-[var(--color-primary)]">Recent Audit Logs</p>
              {recentLogs.length === 0 ? (
                <p className="text-[var(--color-ink-muted)]">No audit events recorded yet.</p>
              ) : (
                recentLogs.map((log) => (
                  <div key={log.id} className="flex justify-between gap-2 text-[var(--color-ink-muted)]">
                    <span>
                      <strong className="text-[var(--color-ink)]">{log.action}</strong> ({log.entityType})
                    </span>
                    <span>{log.actor?.email ?? "system"}</span>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
