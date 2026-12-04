"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";

interface TopicRow {
  id: string;
  slug: string;
  trackCode: string;
  title: string;
  description: string;
  featuredOnHome: boolean;
  sortOrder: number;
}

export function TopicsManager({ topics }: { topics: TopicRow[] }) {
  const router = useRouter();
  const [msg, setMsg] = React.useState<string | null>(null);
  const [newForm, setNewForm] = React.useState({
    trackCode: `TRK-0${topics.length + 1}`,
    title: "",
    slug: "",
    description: "",
    featuredOnHome: false,
    sortOrder: topics.length + 1,
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/admin/topics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newForm),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "Failed to add topic.");
      return;
    }
    setNewForm({
      trackCode: `TRK-0${topics.length + 2}`,
      title: "",
      slug: "",
      description: "",
      featuredOnHome: false,
      sortOrder: topics.length + 2,
    });
    setMsg("Topic created.");
    router.refresh();
  };

  return (
    <div className="space-y-6">
      {msg ? (
        <p role="status" className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-4 py-3 text-sm font-medium text-[var(--color-primary)]">
          {msg}
        </p>
      ) : null}

      <Card>
        <CardHeader>
          <h2 className="font-display text-xl font-bold text-[var(--color-primary)]">
            Add Discussion Topic / Track
          </h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="tp-code" required>Track Code</Label>
              <Input id="tp-code" required value={newForm.trackCode} onChange={(e) => setNewForm({ ...newForm, trackCode: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="tp-order">Sort Order</Label>
              <Input id="tp-order" type="number" value={newForm.sortOrder} onChange={(e) => setNewForm({ ...newForm, sortOrder: Number(e.target.value) })} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="tp-title" required>Topic Title</Label>
              <Input id="tp-title" required value={newForm.title} onChange={(e) => setNewForm({ ...newForm, title: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="tp-desc" required>Description</Label>
              <Textarea id="tp-desc" required rows={2} value={newForm.description} onChange={(e) => setNewForm({ ...newForm, description: e.target.value })} />
            </div>
            <div className="sm:col-span-2 flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={newForm.featuredOnHome}
                  onChange={(e) => setNewForm({ ...newForm, featuredOnHome: e.target.checked })}
                />
                Feature on Home Page (max 3 shown)
              </label>
              <Button type="submit" variant="primary">Add Topic</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {topics.map((topic) => (
          <TopicRowEditor
            key={topic.id}
            topic={topic}
            onSaved={(m) => {
              setMsg(m);
              router.refresh();
            }}
          />
        ))}
      </div>
    </div>
  );
}

function TopicRowEditor({
  topic,
  onSaved,
}: {
  topic: TopicRow;
  onSaved: (m: string) => void;
}) {
  const [trackCode, setTrackCode] = React.useState(topic.trackCode);
  const [title, setTitle] = React.useState(topic.title);
  const [description, setDescription] = React.useState(topic.description);
  const [featuredOnHome, setFeaturedOnHome] = React.useState(topic.featuredOnHome);
  const [sortOrder, setSortOrder] = React.useState(topic.sortOrder);

  const save = async () => {
    const res = await fetch("/api/admin/topics", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: topic.id,
        slug: topic.slug,
        trackCode,
        title,
        description,
        featuredOnHome,
        sortOrder,
      }),
    });
    if (res.ok) onSaved(`Saved topic ${trackCode}.`);
    else onSaved("Unable to update topic.");
  };

  const remove = async () => {
    const res = await fetch(`/api/admin/topics?id=${encodeURIComponent(topic.id)}`, {
      method: "DELETE",
    });
    if (res.ok) onSaved(`Deleted topic ${trackCode}.`);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <div className="flex items-center gap-2">
          <Badge tone="accent">{trackCode}</Badge>
          <span className="text-xs font-mono text-[var(--color-ink-muted)]">{topic.slug}</span>
        </div>
        <button
          type="button"
          onClick={remove}
          aria-label={`Delete ${title}`}
          className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] text-[#b91c1c] hover:bg-[var(--color-danger-bg)] cursor-pointer"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </CardHeader>
      <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <Label htmlFor={`t-code-${topic.id}`}>Track Code</Label>
          <Input id={`t-code-${topic.id}`} value={trackCode} onChange={(e) => setTrackCode(e.target.value)} />
        </div>
        <div>
          <Label htmlFor={`t-ord-${topic.id}`}>Sort Order</Label>
          <Input id={`t-ord-${topic.id}`} type="number" value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))} />
        </div>
        <div className="sm:col-span-3">
          <Label htmlFor={`t-title-${topic.id}`}>Title</Label>
          <Input id={`t-title-${topic.id}`} value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="sm:col-span-3">
          <Label htmlFor={`t-desc-${topic.id}`}>Description</Label>
          <Textarea id={`t-desc-${topic.id}`} rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div className="sm:col-span-3 flex items-center justify-between">
          <label className="flex items-center gap-2 text-xs font-semibold">
            <input type="checkbox" checked={featuredOnHome} onChange={(e) => setFeaturedOnHome(e.target.checked)} />
            Featured on Home
          </label>
          <Button type="button" size="sm" variant="primary" onClick={save}>
            Save Topic
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
