"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { SubmissionStatus } from "@prisma/client";
import { Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Label, Select, Textarea } from "@/components/ui/input";

export interface AdminSubmissionRow {
  id: string;
  submissionCode: string;
  title: string;
  type: string;
  status: SubmissionStatus;
  abstract: string;
  keywords: string[];
  correspondingAuthorName: string;
  correspondingAuthorEmail: string;
  correspondingAuthorAffiliation: string;
  adminComment: string | null;
  submittedAt: string;
  topicTitle: string;
  trackCode: string;
  coAuthors: Array<{ id: string; name: string; email: string; affiliation: string }>;
  files: Array<{ id: string; fileName: string; fileUrl: string }>;
}

const STATUSES = Object.values(SubmissionStatus);

export function SubmissionsManager({ items }: { items: AdminSubmissionRow[] }) {
  const router = useRouter();
  const [filterStatus, setFilterStatus] = React.useState<string>("ALL");
  const [msg, setMsg] = React.useState<string | null>(null);

  const visible = items.filter(
    (s) => filterStatus === "ALL" || s.status === filterStatus
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-4">
        <div className="flex flex-wrap items-center gap-3">
          <Label htmlFor="sub-filter-status" className="mb-0">
            Status:
          </Label>
          <Select
            id="sub-filter-status"
            className="w-48"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="ALL">All ({items.length})</option>
            {STATUSES.map((st) => (
              <option key={st} value={st}>
                {st.replace(/_/g, " ")}
              </option>
            ))}
          </Select>
        </div>

        <a
          href="/api/admin/submissions/export"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Export CSV
        </a>
      </div>

      {msg ? (
        <p role="status" className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-4 py-3 text-sm font-medium text-[var(--color-primary)]">
          {msg}
        </p>
      ) : null}

      {visible.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-sm text-[var(--color-ink-muted)]">
            No submissions match the selected status.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {visible.map((sub) => (
            <SubmissionCardEditor
              key={sub.id}
              item={sub}
              onSaved={(m) => {
                setMsg(m);
                router.refresh();
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function SubmissionCardEditor({
  item,
  onSaved,
}: {
  item: AdminSubmissionRow;
  onSaved: (m: string) => void;
}) {
  const [status, setStatus] = React.useState<SubmissionStatus>(item.status);
  const [adminComment, setAdminComment] = React.useState(item.adminComment ?? "");
  const [saving, setSaving] = React.useState(false);

  const save = async () => {
    setSaving(true);
    const res = await fetch("/api/admin/submissions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, status, adminComment }),
    });
    setSaving(false);
    if (res.ok) {
      onSaved(`Updated ${item.submissionCode} to ${status} and emailed author.`);
    } else {
      onSaved("Failed to update submission status.");
    }
  };

  return (
    <Card>
      <CardHeader className="space-y-2 pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-bold text-[var(--color-primary)]">
              {item.submissionCode}
            </span>
            <Badge tone="accent">{item.trackCode}</Badge>
            <Badge tone="neutral">{item.type.replace(/_/g, " ")}</Badge>
          </div>
          {item.files[0] ? (
            <a
              href={item.files[0].fileUrl}
              className={buttonVariants({ variant: "secondary", size: "sm" })}
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              {item.files[0].fileName}
            </a>
          ) : null}
        </div>
        <h2 className="font-display text-xl font-bold text-[var(--color-primary)]">
          {item.title}
        </h2>
        <p className="text-xs text-[var(--color-ink-muted)]">
          Author: <strong>{item.correspondingAuthorName}</strong> ({item.correspondingAuthorEmail} ·{" "}
          {item.correspondingAuthorAffiliation})
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-[var(--color-ink)] bg-[var(--color-bg)] rounded-[var(--radius-md)] p-3 border border-[var(--color-border)]">
          {item.abstract}
        </p>
        {item.coAuthors.length > 0 ? (
          <p className="text-xs text-[var(--color-ink-muted)]">
            Co-Authors:{" "}
            {item.coAuthors.map((c) => `${c.name} (${c.affiliation})`).join(", ")}
          </p>
        ) : null}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-start pt-2 border-t border-[var(--color-border)]">
          <div>
            <Label htmlFor={`st-${item.id}`}>Editorial Status</Label>
            <Select
              id={`st-${item.id}`}
              value={status}
              onChange={(e) => setStatus(e.target.value as SubmissionStatus)}
            >
              {STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st.replace(/_/g, " ")}
                </option>
              ))}
            </Select>
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor={`cm-${item.id}`}>Comment to Author</Label>
            <Textarea
              id={`cm-${item.id}`}
              rows={2}
              value={adminComment}
              onChange={(e) => setAdminComment(e.target.value)}
            />
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="button" size="sm" variant="primary" disabled={saving} onClick={save}>
            {saving ? "Updating & Emailing..." : "Save Status & Notify Author"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
