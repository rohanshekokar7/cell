"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { SessionKind } from "@prisma/client";
import { Trash2 } from "lucide-react";
import { SessionItem } from "@/components/home/SessionTabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/input";

interface SpeakerOption {
  id: string;
  name: string;
  organisation: string;
}

export function SessionsManager({
  sessions,
  allSpeakers,
}: {
  sessions: Array<SessionItem & { sortOrder?: number }>;
  allSpeakers: SpeakerOption[];
}) {
  const router = useRouter();
  const [msg, setMsg] = React.useState<string | null>(null);
  const [newForm, setNewForm] = React.useState({
    kind: SessionKind.PANEL as SessionKind,
    title: "",
    description: "",
    dateText: "[TBD]",
    timeText: "[TBD]",
    room: "Room [TBD]",
    seatLimit: "",
    sortOrder: sessions.length + 1,
    speakerIds: [] as string[],
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/admin/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...newForm,
        seatLimit: newForm.seatLimit ? Number(newForm.seatLimit) : null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "Unable to create session.");
      return;
    }
    setNewForm({
      kind: SessionKind.PANEL,
      title: "",
      description: "",
      dateText: "[TBD]",
      timeText: "[TBD]",
      room: "Room [TBD]",
      seatLimit: "",
      sortOrder: sessions.length + 2,
      speakerIds: [],
    });
    setMsg("Session created.");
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
            Add Programme Session
          </h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="ses-kind">Session Format</Label>
              <Select
                id="ses-kind"
                value={newForm.kind}
                onChange={(e) => setNewForm({ ...newForm, kind: e.target.value as SessionKind })}
              >
                <option value="PANEL">Panel Discussion</option>
                <option value="KEYNOTE">Keynote Session</option>
                <option value="WORKSHOP">Workshop</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="ses-seat">Seat Limit (workshops only, optional)</Label>
              <Input
                id="ses-seat"
                type="number"
                value={newForm.seatLimit}
                onChange={(e) => setNewForm({ ...newForm, seatLimit: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="ses-title" required>Session Title</Label>
              <Input
                id="ses-title"
                required
                value={newForm.title}
                onChange={(e) => setNewForm({ ...newForm, title: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="ses-date" required>Date Text</Label>
              <Input id="ses-date" required value={newForm.dateText} onChange={(e) => setNewForm({ ...newForm, dateText: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="ses-time" required>Time Text</Label>
              <Input id="ses-time" required value={newForm.timeText} onChange={(e) => setNewForm({ ...newForm, timeText: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="ses-room" required>Room / Hall</Label>
              <Input id="ses-room" required value={newForm.room} onChange={(e) => setNewForm({ ...newForm, room: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="ses-order">Sort Order</Label>
              <Input id="ses-order" type="number" value={newForm.sortOrder} onChange={(e) => setNewForm({ ...newForm, sortOrder: Number(e.target.value) })} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="ses-desc" required>Description</Label>
              <Textarea id="ses-desc" required rows={2} value={newForm.description} onChange={(e) => setNewForm({ ...newForm, description: e.target.value })} />
            </div>
            <div className="sm:col-span-2 space-y-2">
              <p className="text-sm font-semibold text-[var(--color-ink)]">Assign Speakers</p>
              <div className="flex flex-wrap gap-3">
                {allSpeakers.map((sp) => {
                  const checked = newForm.speakerIds.includes(sp.id);
                  return (
                    <label key={sp.id} className="inline-flex items-center gap-1.5 text-xs bg-[var(--color-surface-muted)] px-2.5 py-1.5 rounded">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          setNewForm((prev) => ({
                            ...prev,
                            speakerIds: e.target.checked
                              ? [...prev.speakerIds, sp.id]
                              : prev.speakerIds.filter((id) => id !== sp.id),
                          }))
                        }
                      />
                      {sp.name}
                    </label>
                  );
                })}
              </div>
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" variant="primary">Add Session</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {sessions.map((s) => (
          <SessionRowEditor
            key={s.id}
            session={s}
            allSpeakers={allSpeakers}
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

function SessionRowEditor({
  session,
  allSpeakers,
  onSaved,
}: {
  session: SessionItem & { sortOrder?: number };
  allSpeakers: SpeakerOption[];
  onSaved: (m: string) => void;
}) {
  const [kind, setKind] = React.useState<SessionKind>(session.kind);
  const [title, setTitle] = React.useState(session.title);
  const [description, setDescription] = React.useState(session.description);
  const [dateText, setDateText] = React.useState(session.dateText);
  const [timeText, setTimeText] = React.useState(session.timeText);
  const [room, setRoom] = React.useState(session.room);
  const [seatLimit, setSeatLimit] = React.useState(session.seatLimit ? String(session.seatLimit) : "");
  const [sortOrder, setSortOrder] = React.useState(session.sortOrder ?? 0);
  const [speakerIds, setSpeakerIds] = React.useState(
    session.speakers.map((s) => s.speaker.id)
  );

  const save = async () => {
    const res = await fetch("/api/admin/sessions", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: session.id,
        kind,
        title,
        description,
        dateText,
        timeText,
        room,
        seatLimit: seatLimit ? Number(seatLimit) : null,
        sortOrder,
        speakerIds,
      }),
    });
    if (res.ok) onSaved(`Saved "${title}".`);
    else onSaved("Failed to save session.");
  };

  const remove = async () => {
    const res = await fetch(`/api/admin/sessions?id=${encodeURIComponent(session.id)}`, {
      method: "DELETE",
    });
    if (res.ok) onSaved(`Deleted "${title}".`);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <Badge tone={kind === "WORKSHOP" ? "info" : "accent"}>{kind}</Badge>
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
          <Label htmlFor={`s-kind-${session.id}`}>Format</Label>
          <Select id={`s-kind-${session.id}`} value={kind} onChange={(e) => setKind(e.target.value as SessionKind)}>
            <option value="PANEL">Panel</option>
            <option value="KEYNOTE">Keynote</option>
            <option value="WORKSHOP">Workshop</option>
          </Select>
        </div>
        <div>
          <Label htmlFor={`s-seat-${session.id}`}>Seat Limit</Label>
          <Input id={`s-seat-${session.id}`} type="number" value={seatLimit} onChange={(e) => setSeatLimit(e.target.value)} />
        </div>
        <div>
          <Label htmlFor={`s-ord-${session.id}`}>Order</Label>
          <Input id={`s-ord-${session.id}`} type="number" value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))} />
        </div>
        <div className="sm:col-span-3">
          <Label htmlFor={`s-title-${session.id}`}>Title</Label>
          <Input id={`s-title-${session.id}`} value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <Label htmlFor={`s-date-${session.id}`}>Date</Label>
          <Input id={`s-date-${session.id}`} value={dateText} onChange={(e) => setDateText(e.target.value)} />
        </div>
        <div>
          <Label htmlFor={`s-time-${session.id}`}>Time</Label>
          <Input id={`s-time-${session.id}`} value={timeText} onChange={(e) => setTimeText(e.target.value)} />
        </div>
        <div>
          <Label htmlFor={`s-room-${session.id}`}>Room</Label>
          <Input id={`s-room-${session.id}`} value={room} onChange={(e) => setRoom(e.target.value)} />
        </div>
        <div className="sm:col-span-3">
          <Label htmlFor={`s-desc-${session.id}`}>Description</Label>
          <Textarea id={`s-desc-${session.id}`} rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div className="sm:col-span-3 flex flex-wrap gap-2">
          {allSpeakers.map((sp) => (
            <label key={sp.id} className="inline-flex items-center gap-1.5 text-xs bg-[var(--color-surface-muted)] px-2 py-1 rounded">
              <input
                type="checkbox"
                checked={speakerIds.includes(sp.id)}
                onChange={(e) =>
                  setSpeakerIds((prev) =>
                    e.target.checked ? [...prev, sp.id] : prev.filter((id) => id !== sp.id)
                  )
                }
              />
              {sp.name}
            </label>
          ))}
        </div>
        <div className="sm:col-span-3 flex justify-end">
          <Button type="button" size="sm" variant="primary" onClick={save}>
            Save Session
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
