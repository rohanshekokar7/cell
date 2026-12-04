import type { Metadata } from "next";
import { getGalleryImages } from "@/lib/content";
import { Badge } from "@/components/ui/badge";
import { GalleryGrid } from "@/components/gallery/GalleryGrid";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Photo gallery and visual highlights from Global Entrepreneurship Summit 2027 and the Research Conference.",
};

export default async function GalleryPage() {
  const images = await getGalleryImages();

  return (
    <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6 py-12 sm:py-16 space-y-10">
      <header className="max-w-3xl space-y-3">
        <Badge tone="accent">Visual Archive</Badge>
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-[var(--color-primary)]">
          Summit &amp; Conference Gallery
        </h1>
        <p className="text-base sm:text-lg text-[var(--color-ink-muted)]">
          Filter by event or year and click any image to open the full lightbox viewer.
        </p>
      </header>

      <GalleryGrid images={images} showFilters />
    </div>
  );
}
