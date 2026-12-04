"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { SpeakerTag } from "@prisma/client";
import { Trash2, Upload } from "lucide-react";
import { SpeakerCardItem } from "@/components/speakers/SpeakersShowcase";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/input";

export function SpeakersManager({ speakers }: { speakers: SpeakerCardItem[] }) {
  const router = useRouter();
  const [msg, setMsg] = React.useState<string | null>(null);
  const [uploading, setUploading] = React.useState(false);

  const [newForm, setNewForm] = React.useState({
    name: "",
    slug: "",
    designation: "",
    organisation: "",
    bio: "",
    photoUrl: "/images/placeholders/speaker-avatar.svg",
    roleTag: SpeakerTag.KEYNOTE as SpeakerTag,
    sessionTitle: "",
    sortOrder: speakers.length + 1,
    featured: true,
  });

  const handlePhotoUpload = async (
    file: File,
    onDone: (url: string) => void
  ) => {
    setUploading(true);
    setMsg(null);
    const fd = new FormData();
    fd.append("kind", "image");
    fd.append("folder", "speakers");
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    setUploading(false);
    if (!res.ok) {
      setMsg(data.error || "Photo upload failed.");
      return;
    }
    onDone(data.file.fileUrl);
    setMsg("Speaker photo uploaded.");
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/admin/speakers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newForm),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "Unable to create speaker.");
      return;
    }
    setNewForm({
      name: "",
      slug: "",
      designation: "",
      organisation: "",
      bio: "",
      photoUrl: "/images/placeholders/speaker-avatar.svg",
      roleTag: SpeakerTag.KEYNOTE,
      sessionTitle: "",
      sortOrder: speakers.length + 2,
      featured: true,
    });
    setMsg("Speaker added.");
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
            Add Speaker
          </h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="sp-name" required>Name</Label>
              <Input id="sp-name" required value={newForm.name} onChange={(e) => setNewForm({ ...newForm, name: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="sp-role" required>Role Tag</Label>
              <Select id="sp-role" value={newForm.roleTag} onChange={(e) => setNewForm({ ...newForm, roleTag: e.target.value as SpeakerTag })}>
                <option value="KEYNOTE">Keynote</option>
                <option value="PANEL_MEMBER">Panel member</option>
                <option value="WORKSHOP_LEAD">Workshop lead</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="sp-desig" required>Designation</Label>
              <Input id="sp-desig" required value={newForm.designation} onChange={(e) => setNewForm({ ...newForm, designation: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="sp-org" required>Organisation</Label>
              <Input id="sp-org" required value={newForm.organisation} onChange={(e) => setNewForm({ ...newForm, organisation: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="sp-session">Featured Session Title (optional)</Label>
              <Input id="sp-session" value={newForm.sessionTitle} onChange={(e) => setNewForm({ ...newForm, sessionTitle: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="sp-bio" required>Biography</Label>
              <Textarea id="sp-bio" required rows={3} value={newForm.bio} onChange={(e) => setNewForm({ ...newForm, bio: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="sp-photo">Photo URL or Upload</Label>
              <div className="flex gap-2">
                <Input id="sp-photo" value={newForm.photoUrl} onChange={(e) => setNewForm({ ...newForm, photoUrl: e.target.value })} />
                <label className="inline-flex items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-3 text-xs font-semibold cursor-pointer shrink-0">
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  {uploading ? "..." : "Upload"}
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handlePhotoUpload(f, (url) => setNewForm((p) => ({ ...p, photoUrl: url })));
                    }}
                  />
                </label>
              </div>
            </div>
            <div>
              <Label htmlFor="sp-order">Sort Order</Label>
              <Input id="sp-order" type="number" value={newForm.sortOrder} onChange={(e) => setNewForm({ ...newForm, sortOrder: Number(e.target.value) })} />
            </div>
            <div className="sm:col-span-2 flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={newForm.featured}
                  onChange={(e) => setNewForm({ ...newForm, featured: e.target.checked })}
                />
                Feature on Home Page
              </label>
              <Button type="submit" variant="primary">Add Speaker</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {speakers.map((sp) => (
          <SpeakerRowEditor
            key={sp.id}
            speaker={sp}
            onUpload={handlePhotoUpload}
            onSaved={(message) => {
              setMsg(message);
              router.refresh();
            }}
          />
        ))}
      </div>
    </div>
  );
}

function SpeakerRowEditor({
  speaker,
  onUpload,
  onSaved,
}: {
  speaker: SpeakerCardItem & { sortOrder?: number; featured?: boolean };
  onUpload: (file: File, onDone: (url: string) => void) => Promise<void>;
  onSaved: (message: string) => void;
}) {
  const [name, setName] = React.useState(speaker.name);
  const [designation, setDesignation] = React.useState(speaker.designation);
  const [organisation, setOrganisation] = React.useState(speaker.organisation);
  const [bio, setBio] = React.useState(speaker.bio);
  const [photoUrl, setPhotoUrl] = React.useState(speaker.photoUrl);
  const [roleTag, setRoleTag] = React.useState<SpeakerTag>(speaker.roleTag);
  const [sessionTitle, setSessionTitle] = React.useState(speaker.sessionTitle ?? "");
  const [sortOrder, setSortOrder] = React.useState(speaker.sortOrder ?? 0);
  const [featured, setFeatured] = React.useState(speaker.featured ?? true);
  const [saving, setSaving] = React.useState(false);

  const save = async () => {
    setSaving(true);
    const res = await fetch("/api/admin/speakers", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: speaker.id,
        slug: speaker.slug,
        name,
        designation,
        organisation,
        bio,
        photoUrl,
        roleTag,
        sessionTitle,
        sortOrder,
        featured,
      }),
    });
    setSaving(false);
    if (res.ok) onSaved(`Saved ${name}.`);
    else onSaved("Error saving speaker.");
  };

  const remove = async () => {
    const res = await fetch(`/api/admin/speakers?id=${encodeURIComponent(speaker.id)}`, {
      method: "DELETE",
    });
    if (res.ok) onSaved(`Deleted ${name}.`);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-3 pb-2">
        <div className="flex items-center gap-3">
          <div className="relative h-12 w-12 overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-muted)]">
            <Image src={photoUrl || "/images/placeholders/speaker-avatar.svg"} alt={name} fill sizes="48px" className="object-cover" />
          </div>
          <div>
            <p className="font-display font-bold text-[var(--color-primary)]">{name}</p>
            <Badge tone="neutral">{speaker.slug}</Badge>
          </div>
        </div>
        <button
          type="button"
          onClick={remove}
          aria-label={`Delete ${name}`}
          className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] text-[#b91c1c] hover:bg-[var(--color-danger-bg)] cursor-pointer"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </CardHeader>
      <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <Label htmlFor={`sp-n-${speaker.id}`}>Name</Label>
          <Input id={`sp-n-${speaker.id}`} value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <Label htmlFor={`sp-d-${speaker.id}`}>Designation</Label>
          <Input id={`sp-d-${speaker.id}`} value={designation} onChange={(e) => setDesignation(e.target.value)} />
        </div>
        <div>
          <Label htmlFor={`sp-o-${speaker.id}`}>Organisation</Label>
          <Input id={`sp-o-${speaker.id}`} value={organisation} onChange={(e) => setOrganisation(e.target.value)} />
        </div>
        <div>
          <Label htmlFor={`sp-t-${speaker.id}`}>Role Tag</Label>
          <Select id={`sp-t-${speaker.id}`} value={roleTag} onChange={(e) => setRoleTag(e.target.value as SpeakerTag)}>
            <option value="KEYNOTE">Keynote</option>
            <option value="PANEL_MEMBER">Panel member</option>
            <option value="WORKSHOP_LEAD">Workshop lead</option>
          </Select>
        </div>
        <div>
          <Label htmlFor={`sp-ord-${speaker.id}`}>Sort Order</Label>
          <Input id={`sp-ord-${speaker.id}`} type="number" value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))} />
        </div>
        <div>
          <Label htmlFor={`sp-ph-${speaker.id}`}>Photo</Label>
          <div className="flex gap-2">
            <Input id={`sp-ph-${speaker.id}`} value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} />
            <label className="inline-flex items-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-2.5 text-xs font-semibold cursor-pointer">
              Upload
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onUpload(f, setPhotoUrl);
                }}
              />
            </label>
          </div>
        </div>
        <div className="sm:col-span-3">
          <Label htmlFor={`sp-ses-${speaker.id}`}>Session Title</Label>
          <Input id={`sp-ses-${speaker.id}`} value={sessionTitle} onChange={(e) => setSessionTitle(e.target.value)} />
        </div>
        <div className="sm:col-span-3">
          <Label htmlFor={`sp-b-${speaker.id}`}>Bio</Label>
          <Textarea id={`sp-b-${speaker.id}`} rows={2} value={bio} onChange={(e) => setBio(e.target.value)} />
        </div>
        <div className="sm:col-span-3 flex items-center justify-between">
          <label className="flex items-center gap-2 text-xs font-semibold">
            <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
            Featured on Home
          </label>
          <Button type="button" size="sm" variant="primary" disabled={saving} onClick={save}>
            {saving ? "Saving..." : "Save Speaker"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
