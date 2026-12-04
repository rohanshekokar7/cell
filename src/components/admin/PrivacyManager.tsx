"use client";

import * as React from "react";
import { Download, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";

export function PrivacyManager() {
  const [email, setEmail] = React.useState("");
  const [resultJson, setResultJson] = React.useState<string | null>(null);
  const [msg, setMsg] = React.useState<string | null>(null);

  const handleExport = async () => {
    if (!email.trim()) return;
    setMsg(null);
    const res = await fetch(`/api/admin/privacy?email=${encodeURIComponent(email.trim())}`);
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "Export failed.");
      return;
    }
    setResultJson(JSON.stringify(data, null, 2));
  };

  const handleDelete = async () => {
    if (!email.trim()) return;
    setMsg(null);
    const res = await fetch(`/api/admin/privacy?email=${encodeURIComponent(email.trim())}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "Deletion failed.");
      return;
    }
    setResultJson(null);
    setMsg(
      `Deleted personal data for ${email.trim()} (${data.summary.registrationsRemoved} registrations, ${data.summary.contactsRemoved} contact messages removed).`
    );
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <h2 className="font-display text-xl font-bold text-[var(--color-primary)]">
            Data Subject Export &amp; Erasure Tool
          </h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="max-w-md">
            <Label htmlFor="gdpr-email" required>
              Participant Email Address
            </Label>
            <Input
              id="gdpr-email"
              type="email"
              placeholder="participant@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="primary" onClick={handleExport}>
              <Download className="h-4 w-4" aria-hidden="true" />
              Export Personal Data (JSON)
            </Button>
            <Button type="button" variant="danger" onClick={handleDelete}>
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Delete Person&apos;s Data
            </Button>
          </div>

          {msg ? (
            <p role="status" className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-3 text-sm font-medium">
              {msg}
            </p>
          ) : null}

          {resultJson ? (
            <pre className="max-h-96 overflow-auto rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 text-xs font-mono">
              {resultJson}
            </pre>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
