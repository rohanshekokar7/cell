"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";

interface PageItem {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  contentMarkdown: string;
  templateFileUrl: string | null;
}

export function PoliciesManager({ pages }: { pages: PageItem[] }) {
  const router = useRouter();
  const [msg, setMsg] = React.useState<string | null>(null);

  return (
    <div className="space-y-6">
      {msg ? (
        <p role="status" className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-4 py-3 text-sm font-medium text-[var(--color-primary)]">
          {msg}
        </p>
      ) : null}

      {pages.map((page) => (
        <PolicyEditorCard
          key={page.id}
          page={page}
          onSaved={(m) => {
            setMsg(m);
            router.refresh();
          }}
        />
      ))}
    </div>
  );
}

function PolicyEditorCard({
  page,
  onSaved,
}: {
  page: PageItem;
  onSaved: (m: string) => void;
}) {
  const [title, setTitle] = React.useState(page.title);
  const [summary, setSummary] = React.useState(page.summary ?? "");
  const [contentMarkdown, setContentMarkdown] = React.useState(page.contentMarkdown);
  const [templateFileUrl, setTemplateFileUrl] = React.useState(page.templateFileUrl ?? "");
  const [saving, setSaving] = React.useState(false);

  const save = async () => {
    setSaving(true);
    const res = await fetch("/api/admin/policies", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug: page.slug,
        title,
        summary,
        contentMarkdown,
        templateFileUrl: templateFileUrl || null,
      }),
    });
    setSaving(false);
    if (res.ok) onSaved(`Updated /policies/${page.slug}.`);
    else onSaved("Failed to update policy page.");
  };

  return (
    <Card>
      <CardHeader>
        <p className="text-xs font-mono text-[var(--color-ink-muted)]">/policies/{page.slug}</p>
        <h2 className="font-display text-xl font-bold text-[var(--color-primary)]">{title}</h2>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <Label htmlFor={`p-title-${page.slug}`}>Title</Label>
          <Input id={`p-title-${page.slug}`} value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <Label htmlFor={`p-sum-${page.slug}`}>Summary</Label>
          <Input id={`p-sum-${page.slug}`} value={summary} onChange={(e) => setSummary(e.target.value)} />
        </div>
        {page.slug === "guidelines" ? (
          <div>
            <Label htmlFor={`p-tpl-${page.slug}`}>Template File URL</Label>
            <Input id={`p-tpl-${page.slug}`} value={templateFileUrl} onChange={(e) => setTemplateFileUrl(e.target.value)} />
          </div>
        ) : null}
        <div>
          <Label htmlFor={`p-md-${page.slug}`}>Content (Markdown)</Label>
          <Textarea
            id={`p-md-${page.slug}`}
            rows={8}
            className="font-mono text-xs"
            value={contentMarkdown}
            onChange={(e) => setContentMarkdown(e.target.value)}
          />
        </div>
        <div className="flex justify-end">
          <Button type="button" size="sm" variant="primary" disabled={saving} onClick={save}>
            {saving ? "Saving..." : "Save Page"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
