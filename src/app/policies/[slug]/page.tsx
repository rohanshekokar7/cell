import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowRight, Download } from "lucide-react";
import { getEventConfig } from "@/lib/event-config";
import { getPolicyPage } from "@/lib/content";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPolicyPage(slug);
  if (!page) return { title: "Policy Not Found" };
  return {
    title: page.title,
    description: page.summary ?? undefined,
  };
}

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [page, event] = await Promise.all([getPolicyPage(slug), getEventConfig()]);

  if (!page) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12 sm:py-16 space-y-8">
      <header className="space-y-3 border-b border-[var(--color-border)] pb-6">
        <Badge tone="primary">Policy &amp; Guidelines</Badge>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--color-primary)]">
          {page.title}
        </h1>
        {page.summary ? (
          <p className="text-base text-[var(--color-ink-muted)]">{page.summary}</p>
        ) : null}
      </header>

      {slug === "guidelines" ? (
        <div className="rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-[var(--color-primary)]">
              Manuscript &amp; Abstract Template
            </h2>
            <p className="text-sm text-[var(--color-ink-muted)]">
              Abstract limit: {event.maxAbstractWords} words · Max file size: {event.maxFileSizeMb} MB (PDF or DOCX)
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={page.templateFileUrl || "/api/template"}
              download
              className={buttonVariants({ variant: "primary", size: "md" })}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download DOCX Template
            </a>
            <Link
              href="/submission"
              className={buttonVariants({ variant: "accent", size: "md" })}
            >
              Submit Paper
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      ) : null}

      <article className="rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-white p-6 sm:p-10 shadow-[var(--shadow-sm)] space-y-4 text-[var(--color-ink)] [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-[var(--color-primary)] [&_h2]:mt-6 [&_h2]:mb-2 [&_h3]:font-display [&_h3]:text-lg [&_h3]:font-bold [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1.5 [&_p]:leading-relaxed [&_a]:text-[var(--color-primary)] [&_a]:underline">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {page.contentMarkdown}
        </ReactMarkdown>
      </article>

      <nav
        aria-label="Policy navigation"
        className="flex flex-wrap gap-3 pt-2 text-sm font-semibold"
      >
        <Link href="/policies/guidelines" className="text-[var(--color-primary)] hover:underline">
          Author Guidelines
        </Link>
        <span aria-hidden="true" className="text-[var(--color-border-strong)]">·</span>
        <Link href="/policies/terms" className="text-[var(--color-primary)] hover:underline">
          Terms &amp; Conditions
        </Link>
        <span aria-hidden="true" className="text-[var(--color-border-strong)]">·</span>
        <Link href="/policies/privacy" className="text-[var(--color-primary)] hover:underline">
          Privacy Policy
        </Link>
        <span aria-hidden="true" className="text-[var(--color-border-strong)]">·</span>
        <Link href="/policies/code-of-conduct" className="text-[var(--color-primary)] hover:underline">
          Code of Conduct
        </Link>
      </nav>
    </div>
  );
}
