"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";

interface EmailTpl {
  id: string;
  key: string;
  name: string;
  subject: string;
  bodyHtml: string;
  bodyText: string;
  variablesHint: string;
}

interface OutboxRow {
  id: string;
  to: string;
  subject: string;
  provider: string;
  createdAt: string;
}

export function EmailTemplatesManager({
  templates,
  outbox,
}: {
  templates: EmailTpl[];
  outbox: OutboxRow[];
}) {
  const router = useRouter();
  const [msg, setMsg] = React.useState<string | null>(null);

  return (
    <div className="space-y-6">
      {msg ? (
        <p role="status" className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-4 py-3 text-sm font-medium text-[var(--color-primary)]">
          {msg}
        </p>
      ) : null}

      <div className="space-y-4">
        {templates.map((tpl) => (
          <TemplateEditorCard
            key={tpl.id}
            tpl={tpl}
            onSaved={(m) => {
              setMsg(m);
              router.refresh();
            }}
          />
        ))}
      </div>

      <Card>
        <CardHeader>
          <h2 className="font-display text-xl font-bold text-[var(--color-primary)]">
            Recent Outbox Log (Last 15 Emails)
          </h2>
        </CardHeader>
        <CardContent className="space-y-2 text-xs">
          {outbox.length === 0 ? (
            <p className="text-[var(--color-ink-muted)]">No emails dispatched yet.</p>
          ) : (
            outbox.map((m) => (
              <div
                key={m.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded border border-[var(--color-border)] p-2.5"
              >
                <div>
                  <span className="font-semibold text-[var(--color-primary)]">{m.to}</span> —{" "}
                  <span>{m.subject}</span>
                </div>
                <span className="text-[var(--color-ink-muted)]">
                  {m.provider} · {new Date(m.createdAt).toLocaleString()}
                </span>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function TemplateEditorCard({
  tpl,
  onSaved,
}: {
  tpl: EmailTpl;
  onSaved: (m: string) => void;
}) {
  const [subject, setSubject] = React.useState(tpl.subject);
  const [bodyHtml, setBodyHtml] = React.useState(tpl.bodyHtml);
  const [bodyText, setBodyText] = React.useState(tpl.bodyText);

  const save = async () => {
    const res = await fetch("/api/admin/emails", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: tpl.id, subject, bodyHtml, bodyText }),
    });
    if (res.ok) onSaved(`Saved template "${tpl.name}".`);
  };

  return (
    <Card>
      <CardHeader className="pb-2">
        <p className="font-mono text-xs text-[var(--color-ink-muted)]">{tpl.key}</p>
        <h2 className="font-display text-xl font-bold text-[var(--color-primary)]">{tpl.name}</h2>
        <p className="text-xs text-[var(--color-ink-muted)]">Variables: {tpl.variablesHint}</p>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <Label htmlFor={`es-${tpl.id}`}>Subject</Label>
          <Input id={`es-${tpl.id}`} value={subject} onChange={(e) => setSubject(e.target.value)} />
        </div>
        <div>
          <Label htmlFor={`eh-${tpl.id}`}>HTML Body</Label>
          <Textarea id={`eh-${tpl.id}`} rows={4} className="font-mono text-xs" value={bodyHtml} onChange={(e) => setBodyHtml(e.target.value)} />
        </div>
        <div>
          <Label htmlFor={`et-${tpl.id}`}>Plain-Text Body</Label>
          <Textarea id={`et-${tpl.id}`} rows={3} className="font-mono text-xs" value={bodyText} onChange={(e) => setBodyText(e.target.value)} />
        </div>
        <div className="flex justify-end">
          <Button type="button" size="sm" variant="primary" onClick={save}>
            Save Template
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
