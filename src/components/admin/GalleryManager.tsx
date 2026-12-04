"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Trash2, Upload } from "lucide-react";
import { GalleryItem } from "@/components/gallery/GalleryGrid";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";

export function GalleryManager({
  images,
}: {
  images: Array<GalleryItem & { sortOrder: number }>;
}) {
  const router = useRouter();
  const [msg, setMsg] = React.useState<string | null>(null);
  const [uploading, setUploading] = React.useState(false);

  const [bulkMeta, setBulkMeta] = React.useState({
    eventTag: "GES 2027",
    year: 2027,
    defaultCaption: "",
  });

  const handleBulkFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploading(true);
    setMsg(null);
    const fd = new FormData();
    fd.append("kind", "image");
    fd.append("folder", "gallery");
    Array.from(fileList).forEach((f) => fd.append("file", f));

    const upRes = await fetch("/api/upload", { method: "POST", body: fd });
    const upData = await upRes.json();
    if (!upRes.ok) {
      setUploading(false);
      setMsg(upData.error || "Bulk upload failed.");
      return;
    }

    const uploadedFiles: Array<{ fileName: string; fileUrl: string }> = upData.files || [];
    const items = uploadedFiles.map((f, i) => ({
      title: f.fileName.replace(/\.[^/.]+$/, "") || `Gallery Image ${images.length + i + 1}`,
      caption: bulkMeta.defaultCaption || null,
      imageUrl: f.fileUrl,
      eventTag: bulkMeta.eventTag,
      year: bulkMeta.year,
      sortOrder: images.length + i + 1,
    }));

    const saveRes = await fetch("/api/admin/gallery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
    });
    setUploading(false);
    if (!saveRes.ok) {
      setMsg("Uploaded files, but failed saving gallery records.");
      return;
    }
    setMsg(`Added ${items.length} gallery image(s).`);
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
            Bulk Upload Gallery Images
          </h2>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <Label htmlFor="bulk-tag">Event Tag</Label>
            <Input
              id="bulk-tag"
              value={bulkMeta.eventTag}
              onChange={(e) => setBulkMeta({ ...bulkMeta, eventTag: e.target.value })}
            />
          </div>
          <div>
            <Label htmlFor="bulk-year">Year</Label>
            <Input
              id="bulk-year"
              type="number"
              value={bulkMeta.year}
              onChange={(e) => setBulkMeta({ ...bulkMeta, year: Number(e.target.value) })}
            />
          </div>
          <div>
            <Label htmlFor="bulk-cap">Optional Caption</Label>
            <Input
              id="bulk-cap"
              placeholder="Applied to uploaded batch"
              value={bulkMeta.defaultCaption}
              onChange={(e) => setBulkMeta({ ...bulkMeta, defaultCaption: e.target.value })}
            />
          </div>
          <div className="sm:col-span-3">
            <label className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--color-primary-hover)] cursor-pointer">
              <Upload className="h-4 w-4" aria-hidden="true" />
              {uploading ? "Uploading..." : "Select Multiple Images (JPG, PNG, WebP, SVG)"}
              <input
                type="file"
                multiple
                accept="image/*"
                className="sr-only"
                onChange={(e) => handleBulkFiles(e.target.files)}
              />
            </label>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {images.map((img) => (
          <GalleryRowEditor
            key={img.id}
            image={img}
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

function GalleryRowEditor({
  image,
  onSaved,
}: {
  image: GalleryItem & { sortOrder: number };
  onSaved: (m: string) => void;
}) {
  const [title, setTitle] = React.useState(image.title);
  const [caption, setCaption] = React.useState(image.caption ?? "");
  const [eventTag, setEventTag] = React.useState(image.eventTag);
  const [year, setYear] = React.useState(image.year);
  const [sortOrder, setSortOrder] = React.useState(image.sortOrder);

  const save = async () => {
    const res = await fetch("/api/admin/gallery", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: image.id,
        title,
        caption,
        imageUrl: image.imageUrl,
        eventTag,
        year,
        sortOrder,
      }),
    });
    if (res.ok) onSaved(`Saved "${title}".`);
  };

  const remove = async () => {
    const res = await fetch(`/api/admin/gallery?id=${encodeURIComponent(image.id)}`, {
      method: "DELETE",
    });
    if (res.ok) onSaved(`Deleted "${title}".`);
  };

  return (
    <Card>
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-t-[var(--radius-lg)] bg-[var(--color-surface-muted)]">
        <Image src={image.imageUrl} alt={title} fill sizes="(max-width: 640px) 100vw, 400px" className="object-cover" />
      </div>
      <CardContent className="pt-4 space-y-3">
        <div>
          <Label htmlFor={`g-title-${image.id}`}>Title</Label>
          <Input id={`g-title-${image.id}`} value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <Label htmlFor={`g-cap-${image.id}`}>Caption</Label>
          <Input id={`g-cap-${image.id}`} value={caption} onChange={(e) => setCaption(e.target.value)} />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div>
            <Label htmlFor={`g-tag-${image.id}`}>Event</Label>
            <Input id={`g-tag-${image.id}`} value={eventTag} onChange={(e) => setEventTag(e.target.value)} />
          </div>
          <div>
            <Label htmlFor={`g-yr-${image.id}`}>Year</Label>
            <Input id={`g-yr-${image.id}`} type="number" value={year} onChange={(e) => setYear(Number(e.target.value))} />
          </div>
          <div>
            <Label htmlFor={`g-ord-${image.id}`}>Order</Label>
            <Input id={`g-ord-${image.id}`} type="number" value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))} />
          </div>
        </div>
        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            onClick={remove}
            aria-label={`Delete ${title}`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] text-[#b91c1c] hover:bg-[var(--color-danger-bg)] cursor-pointer"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
          <Button type="button" size="sm" variant="primary" onClick={save}>
            Save Image
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
