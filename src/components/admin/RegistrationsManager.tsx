"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { RegistrationStatus } from "@prisma/client";
import { Download, Mail } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/input";

export interface AdminRegistrationRow {
  id: string;
  registrationCode: string;
  eventType: string;
  status: RegistrationStatus;
  fullName: string;
  email: string;
  phone: string;
  organisation: string | null;
  city: string | null;
  country: string;
  participantCount: number;
  currency: string;
  totalAmount: number;
  feeCategoryName: string | null;
  createdAt: string;
}

const REG_STATUSES = Object.values(RegistrationStatus);

export function RegistrationsManager({
  items,
}: {
  items: AdminRegistrationRow[];
}) {
  const router = useRouter();
  const [query, setQuery] = React.useState("");
  const [eventFilter, setEventFilter] = React.useState("ALL");
  const [statusFilter, setStatusFilter] = React.useState("ALL");
  const [msg, setMsg] = React.useState<string | null>(null);

  const visible = items.filter((r) => {
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      r.fullName.toLowerCase().includes(q) ||
      r.email.toLowerCase().includes(q) ||
      r.registrationCode.toLowerCase().includes(q);
    const matchEvent = eventFilter === "ALL" || r.eventType === eventFilter;
    const matchStatus = statusFilter === "ALL" || r.status === statusFilter;
    return matchQuery && matchEvent && matchStatus;
  });

  const exportUrl = `/api/admin/registrations/export?eventType=${encodeURIComponent(
    eventFilter
  )}&status=${encodeURIComponent(statusFilter)}`;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-4 items-end">
        <div className="sm:col-span-2">
          <Label htmlFor="reg-search">Search Name, Email, or ID</Label>
          <Input
            id="reg-search"
            placeholder="Search..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="reg-ev-filter">Event</Label>
          <Select
            id="reg-ev-filter"
            value={eventFilter}
            onChange={(e) => setEventFilter(e.target.value)}
          >
            <option value="ALL">All Events</option>
            <option value="GES">GES</option>
            <option value="CONFERENCE">CONFERENCE</option>
          </Select>
        </div>
        <div>
          <Label htmlFor="reg-st-filter">Status</Label>
          <Select
            id="reg-st-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Statuses</option>
            {REG_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </Select>
        </div>
        <div className="sm:col-span-4 flex justify-between items-center pt-1">
          <p className="text-xs text-[var(--color-ink-muted)]">
            Showing {visible.length} of {items.length} registrations
          </p>
          <a href={exportUrl} className={buttonVariants({ variant: "outline", size: "sm" })}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Export CSV
          </a>
        </div>
      </div>

      {msg ? (
        <p role="status" className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-4 py-3 text-sm font-medium text-[var(--color-primary)]">
          {msg}
        </p>
      ) : null}

      {visible.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-sm text-[var(--color-ink-muted)]">
            No registrations match your filter.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {visible.map((reg) => (
            <RegistrationRowCard
              key={reg.id}
              reg={reg}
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

function RegistrationRowCard({
  reg,
  onSaved,
}: {
  reg: AdminRegistrationRow;
  onSaved: (m: string) => void;
}) {
  const [status, setStatus] = React.useState<RegistrationStatus>(reg.status);
  const [fullName, setFullName] = React.useState(reg.fullName);
  const [organisation, setOrganisation] = React.useState(reg.organisation ?? "");
  const [city, setCity] = React.useState(reg.city ?? "");
  const [busy, setBusy] = React.useState(false);

  const save = async (overrideStatus?: RegistrationStatus) => {
    setBusy(true);
    const nextStatus = overrideStatus ?? status;
    const res = await fetch("/api/admin/registrations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: reg.id,
        status: nextStatus,
        fullName,
        organisation,
        city,
      }),
    });
    setBusy(false);
    if (res.ok) {
      setStatus(nextStatus);
      onSaved(`Updated registration ${reg.registrationCode}.`);
    } else {
      onSaved("Failed to update registration.");
    }
  };

  const resendEmail = async () => {
    setBusy(true);
    const res = await fetch("/api/admin/registrations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: reg.id }),
    });
    setBusy(false);
    if (res.ok) onSaved(`Resent confirmation email to ${reg.email}.`);
    else onSaved("Failed to resend email.");
  };

  return (
    <Card>
      <CardHeader className="flex flex-wrap items-center justify-between gap-2 pb-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-bold text-[var(--color-primary)]">
            {reg.registrationCode}
          </span>
          <Badge tone={reg.eventType === "GES" ? "primary" : "accent"}>
            {reg.eventType}
          </Badge>
          <Badge
            tone={
              status === "CONFIRMED"
                ? "success"
                : status === "PENDING"
                ? "warning"
                : status === "FAILED"
                ? "danger"
                : "neutral"
            }
          >
            {status}
          </Badge>
        </div>
        <span className="text-sm font-bold text-[var(--color-primary)]">
          {reg.totalAmount === 0
            ? "Free"
            : formatCurrency(reg.totalAmount, reg.currency)}
        </span>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <p className="text-xs text-[var(--color-ink-muted)]">
          {reg.email} · {reg.phone} · {reg.country}
          {reg.feeCategoryName ? ` · ${reg.feeCategoryName} (×${reg.participantCount})` : ""}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <Label htmlFor={`rn-${reg.id}`}>Full Name</Label>
            <Input id={`rn-${reg.id}`} value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </div>
          <div>
            <Label htmlFor={`ro-${reg.id}`}>Organisation</Label>
            <Input id={`ro-${reg.id}`} value={organisation} onChange={(e) => setOrganisation(e.target.value)} />
          </div>
          <div>
            <Label htmlFor={`rc-${reg.id}`}>City</Label>
            <Input id={`rc-${reg.id}`} value={city} onChange={(e) => setCity(e.target.value)} />
          </div>
          <div>
            <Label htmlFor={`rs-${reg.id}`}>Status</Label>
            <Select id={`rs-${reg.id}`} value={status} onChange={(e) => setStatus(e.target.value as RegistrationStatus)}>
              {REG_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <Button type="button" size="sm" variant="secondary" disabled={busy} onClick={resendEmail}>
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            Resend Confirmation
          </Button>
          <div className="flex gap-2">
            {status !== "CANCELLED" ? (
              <Button
                type="button"
                size="sm"
                variant="danger"
                disabled={busy}
                onClick={() => save(RegistrationStatus.CANCELLED)}
              >
                Cancel Registration
              </Button>
            ) : null}
            <Button type="button" size="sm" variant="primary" disabled={busy} onClick={() => save()}>
              Save Changes
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
