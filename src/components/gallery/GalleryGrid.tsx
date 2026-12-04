"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { NativeDialog } from "@/components/ui/native-dialog";
import { cn } from "@/lib/utils";

export interface GalleryItem {
  id: string;
  title: string;
  caption: string | null;
  imageUrl: string;
  eventTag: string;
  year: number;
}

export function GalleryGrid({
  images,
  showFilters = true,
}: {
  images: GalleryItem[];
  showFilters?: boolean;
}) {
  const [selectedYear, setSelectedYear] = React.useState<string>("ALL");
  const [selectedEvent, setSelectedEvent] = React.useState<string>("ALL");
  const [lightboxIndex, setLightboxIndex] = React.useState<number | null>(null);

  const years = React.useMemo(
    () => Array.from(new Set(images.map((img) => String(img.year)))).sort((a, b) => Number(b) - Number(a)),
    [images]
  );

  const eventTags = React.useMemo(
    () => Array.from(new Set(images.map((img) => img.eventTag))).sort(),
    [images]
  );

  const filtered = React.useMemo(() => {
    return images.filter((img) => {
      const yearMatch = selectedYear === "ALL" || String(img.year) === selectedYear;
      const eventMatch = selectedEvent === "ALL" || img.eventTag === selectedEvent;
      return yearMatch && eventMatch;
    });
  }, [images, selectedYear, selectedEvent]);

  const activeItem = lightboxIndex !== null ? filtered[lightboxIndex] ?? null : null;

  React.useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null || filtered.length === 0 ? null : (prev + 1) % filtered.length
        );
      } else if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null || filtered.length === 0
            ? null
            : (prev - 1 + filtered.length) % filtered.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIndex, filtered.length]);

  return (
    <div>
      {showFilters ? (
        <div className="mb-8 flex flex-col sm:flex-row flex-wrap gap-4 items-start sm:items-center justify-between rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-4">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by event">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-ink-muted)] mr-1">
              Event:
            </span>
            {["ALL", ...eventTags].map((tag) => (
              <button
                key={tag}
                type="button"
                aria-pressed={selectedEvent === tag}
                onClick={() => {
                  setSelectedEvent(tag);
                  setLightboxIndex(null);
                }}
                className={cn(
                  "min-h-[36px] rounded-[var(--radius-pill)] border px-3 py-1 text-xs font-semibold cursor-pointer",
                  selectedEvent === tag
                    ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                    : "border-[var(--color-border)] bg-[var(--color-surface-muted)] text-[var(--color-ink)]"
                )}
              >
                {tag === "ALL" ? "All Events" : tag}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by year">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-ink-muted)] mr-1">
              Year:
            </span>
            {["ALL", ...years].map((yr) => (
              <button
                key={yr}
                type="button"
                aria-pressed={selectedYear === yr}
                onClick={() => {
                  setSelectedYear(yr);
                  setLightboxIndex(null);
                }}
                className={cn(
                  "min-h-[36px] rounded-[var(--radius-pill)] border px-3 py-1 text-xs font-semibold cursor-pointer",
                  selectedYear === yr
                    ? "border-[var(--color-accent)] bg-[var(--color-accent)] text-[#0f172a]"
                    : "border-[var(--color-border)] bg-[var(--color-surface-muted)] text-[var(--color-ink)]"
                )}
              >
                {yr === "ALL" ? "All Years" : yr}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <p className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-8 text-center text-[var(--color-ink-muted)]">
          No gallery items found for this filter.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filtered.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              className="group text-left rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white overflow-hidden shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)] cursor-pointer"
            >
              <div className="relative aspect-[4/3] w-full bg-[var(--color-surface-muted)] overflow-hidden">
                <Image
                  src={item.imageUrl}
                  alt={item.caption || item.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:transform-none"
                  loading="lazy"
                />
              </div>
              <div className="p-3.5 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone="neutral">{item.eventTag}</Badge>
                  <span className="text-xs font-semibold text-[var(--color-ink-muted)]">
                    {item.year}
                  </span>
                </div>
                <p className="text-sm font-semibold text-[var(--color-primary)] line-clamp-1">
                  {item.title}
                </p>
                {item.caption ? (
                  <p className="text-xs text-[var(--color-ink-muted)] line-clamp-2">
                    {item.caption}
                  </p>
                ) : null}
              </div>
            </button>
          ))}
        </div>
      )}

      <NativeDialog
        open={Boolean(activeItem)}
        onClose={() => setLightboxIndex(null)}
        title={activeItem?.title ?? "Gallery Image"}
        maxWidthClass="w-[min(95dvw,56rem)]"
      >
        {activeItem ? (
          <div className="space-y-4">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-surface-muted)]">
              <Image
                src={activeItem.imageUrl}
                alt={activeItem.caption || activeItem.title}
                fill
                sizes="(max-width: 768px) 95vw, 820px"
                className="object-contain"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[var(--color-ink)]">
                  {activeItem.caption || activeItem.title}
                </p>
                <p className="text-xs text-[var(--color-ink-muted)]">
                  {activeItem.eventTag} · {activeItem.year}
                </p>
              </div>
              {filtered.length > 1 ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((prev) =>
                        prev === null ? 0 : (prev - 1 + filtered.length) % filtered.length
                      )
                    }
                    aria-label="Previous image"
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3 py-1.5 text-xs font-semibold hover:bg-[var(--color-surface-muted)] cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    Prev
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((prev) =>
                        prev === null ? 0 : (prev + 1) % filtered.length
                      )
                    }
                    aria-label="Next image"
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3 py-1.5 text-xs font-semibold hover:bg-[var(--color-surface-muted)] cursor-pointer"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </NativeDialog>
    </div>
  );
}
