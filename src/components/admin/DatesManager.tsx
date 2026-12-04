"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ImportantDateKind } from "@prisma/client";
import { Trash2 } from "lucide-react";
import { ImportantDateItem } from "@/lib/event-config";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/input";

const DATE_KINDS = Object.values(ImportantDateKind);

export function DatesManager({ items }: { items: ImportantDateItem[] }) {
  const router = useRouter();
  const [statusMsg, setStatusMsg] = React.useState<string | null>(null);
  const [creating, setCreating] = React.useState(false);

  const [newForm, setNewForm] = React.useState({
    label: "",
    slug: "",
    description: "",
    displayDate: "[TBD]",
    dateIso: "",
    targetRoute: "/submission",
    kind: ImportantDateKind.CUSTOM as ImportantDateKind,
    showInDeadlineBar: false,
    showOnTimeline: true,
    sortOrder: items.length + 1,
  });

  const handleSaveItem = async (
    item: ImportantDateItem,
    patch: {
      label: string;
      displayDate: string;
      dateIso: string;
      targetRoute: string;
      kind: ImportantDateKind;
      showInDeadlineBar: boolean;
      showOnTimeline: boolean;
      sortOrder: number;
      description: string;
    }
  ) => {
    setStatusMsg(null);
    const res = await fetch("/api/admin/dates", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: item.id,
        slug: item.slug,
        ...patch,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg(data.error || "Failed to update milestone.");
      return;
    }
    setStatusMsg(`Updated "${patch.label}".`);
    router.refresh();
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setStatusMsg(null);
    const res = await fetch("/api/admin/dates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newForm),
    });
    const data = await res.json();
    setCreating(false);
    if (!res.ok) {
      setStatusMsg(data.error || "Unable to add milestone.");
      return;
    }
    setNewForm({
      label: "",
      slug: "",
      description: "",
      displayDate: "[TBD]",
      dateIso: "",
      targetRoute: "/submission",
      kind: ImportantDateKind.CUSTOM,
      showInDeadlineBar: false,
      showOnTimeline: true,
      sortOrder: items.length + 2,
    });
    setStatusMsg("Added new milestone.");
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    setStatusMsg(null);
    const res = await fetch(`/api/admin/dates?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setStatusMsg("Milestone deleted.");
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      {statusMsg ? (
        <p
          role="status"
          className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-4 py-3 text-sm font-medium text-[var(--color-primary)]"
        >
          {statusMsg}
        </p>
      ) : null}

      <div className="space-y-4">
        {items.map((item) => (
          <DateRowEditor
            key={item.id}
            item={item}
            onSave={(patch) => handleSaveItem(item, patch)}
            onDelete={() => handleDelete(item.id)}
          />
        ))}
      </div>

      <Card>
        <CardHeader>
          <h2 className="font-display text-xl font-bold text-[var(--color-primary)]">
            Add Milestone Date
          </h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="new-date-label" required>Label</Label>
              <Input
                id="new-date-label"
                required
                value={newForm.label}
                onChange={(e) => setNewForm({ ...newForm, label: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="new-date-display" required>Display Date (e.g. [TBD] or 15 Aug 2027)</Label>
              <Input
                id="new-date-display"
                required
                value={newForm.displayDate}
                onChange={(e) => setNewForm({ ...newForm, displayDate: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="new-date-iso">Exact Date/Time (optional ISO for countdown &amp; status)</Label>
              <Input
                id="new-date-iso"
                type="datetime-local"
                value={newForm.dateIso}
                onChange={(e) => setNewForm({ ...newForm, dateIso: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="new-date-route" required>Target Link</Label>
              <Input
                id="new-date-route"
                value={newForm.targetRoute}
                onChange={(e) => setNewForm({ ...newForm, targetRoute: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="new-date-kind">Kind</Label>
              <Select
                id="new-date-kind"
                value={newForm.kind}
                onChange={(e) => setNewForm({ ...newForm, kind: e.target.value as ImportantDateKind })}
              >
                {DATE_KINDS.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="new-date-order">Sort Order</Label>
              <Input
                id="new-date-order"
                type="number"
                value={newForm.sortOrder}
                onChange={(e) => setNewForm({ ...newForm, sortOrder: Number(e.target.value) })}
              />
            </div>
            <div className="sm:col-span-2 flex flex-wrap gap-6 pt-1">
              <label className="flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={newForm.showInDeadlineBar}
                  onChange={(e) => setNewForm({ ...newForm, showInDeadlineBar: e.target.checked })}
                />
                Show in top Deadline Bar
              </label>
              <label className="flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={newForm.showOnTimeline}
                  onChange={(e) => setNewForm({ ...newForm, showOnTimeline: e.target.checked })}
                />
                Show on /submission Timeline
              </label>
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" variant="primary" disabled={creating}>
                {creating ? "Adding..." : "Add Milestone"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function DateRowEditor({
  item,
  onSave,
  onDelete,
}: {
  item: ImportantDateItem;
  onSave: (patch: {
    label: string;
    displayDate: string;
    dateIso: string;
    targetRoute: string;
    kind: ImportantDateKind;
    showInDeadlineBar: boolean;
    showOnTimeline: boolean;
    sortOrder: number;
    description: string;
  }) => Promise<void>;
  onDelete: () => Promise<void>;
}) {
  const [label, setLabel] = React.useState(item.label);
  const [displayDate, setDisplayDate] = React.useState(item.displayDate);
  const [dateIso, setDateIso] = React.useState(
    item.date ? new Date(item.date).toISOString().slice(0, 16) : ""
  );
  const [targetRoute, setTargetRoute] = React.useState(item.targetRoute);
  const [kind, setKind] = React.useState<ImportantDateKind>(item.kind);
  const [showInDeadlineBar, setShowInDeadlineBar] = React.useState(item.showInDeadlineBar);
  const [showOnTimeline, setShowOnTimeline] = React.useState(item.showOnTimeline);
  const [sortOrder, setSortOrder] = React.useState(item.sortOrder);
  const [description, setDescription] = React.useState(item.description ?? "");
  const [saving, setSaving] = React.useState(false);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <div className="flex items-center gap-2">
          <Badge tone={item.status === "Closed" ? "danger" : item.status === "Open" ? "success" : "info"}>
            {item.status}
          </Badge>
          <span className="font-mono text-xs text-[var(--color-ink-muted)]">{item.slug}</span>
        </div>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Delete ${item.label}`}
          className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] text-[#b91c1c] hover:bg-[var(--color-danger-bg)] cursor-pointer"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </CardHeader>
      <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <Label htmlFor={`label-${item.id}`}>Label</Label>
          <Input id={`label-${item.id}`} value={label} onChange={(e) => setLabel(e.target.value)} />
        </div>
        <div>
          <Label htmlFor={`disp-${item.id}`}>Display Date</Label>
          <Input id={`disp-${item.id}`} value={displayDate} onChange={(e) => setDisplayDate(e.target.value)} />
        </div>
        <div>
          <Label htmlFor={`iso-${item.id}`}>Concrete Date (optional)</Label>
          <Input id={`iso-${item.id}`} type="datetime-local" value={dateIso} onChange={(e) => setDateIso(e.target.value)} />
        </div>
        <div>
          <Label htmlFor={`route-${item.id}`}>Target Route</Label>
          <Input id={`route-${item.id}`} value={targetRoute} onChange={(e) => setTargetRoute(e.target.value)} />
        </div>
        <div>
          <Label htmlFor={`kind-${item.id}`}>Milestone Kind</Label>
          <Select id={`kind-${item.id}`} value={kind} onChange={(e) => setKind(e.target.value as ImportantDateKind)}>
            {DATE_KINDS.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor={`order-${item.id}`}>Order</Label>
          <Input id={`order-${item.id}`} type="number" value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))} />
        </div>
        <div className="sm:col-span-3">
          <Label htmlFor={`desc-${item.id}`}>Description</Label>
          <Input id={`desc-${item.id}`} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div className="sm:col-span-3 flex flex-wrap items-center justify-between gap-4 pt-1">
          <div className="flex flex-wrap gap-5">
            <label className="flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={showInDeadlineBar}
                onChange={(e) => setShowInDeadlineBar(e.target.checked)}
              />
              Deadline Bar
            </label>
            <label className="flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={showOnTimeline}
                onChange={(e) => setShowOnTimeline(e.target.checked)}
              />
              Timeline
            </label>
          </div>
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={saving}
            onClick={async () => {
              setSaving(true);
              await onSave({
                label,
                displayDate,
                dateIso,
                targetRoute,
                kind,
                showInDeadlineBar,
                showOnTimeline,
                sortOrder,
                description,
              });
              setSaving(false);
            }}
          >
            {saving ? "Saving..." : "Save Milestone"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
