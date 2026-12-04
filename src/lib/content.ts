import { SessionKind, SpeakerTag } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function getSpeakers(filterTag?: SpeakerTag) {
  return prisma.speaker.findMany({
    where: filterTag ? { roleTag: filterTag } : undefined,
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    include: {
      sessions: {
        include: {
          session: true,
        },
      },
    },
  });
}

export async function getSpeakerBySlug(slug: string) {
  return prisma.speaker.findUnique({
    where: { slug },
    include: {
      sessions: {
        include: {
          session: true,
        },
      },
    },
  });
}

export async function getTopics(onlyFeatured = false) {
  return prisma.topic.findMany({
    where: onlyFeatured ? { featuredOnHome: true } : undefined,
    orderBy: { sortOrder: "asc" },
  });
}

export async function getSessions(kind?: SessionKind) {
  return prisma.session.findMany({
    where: kind ? { kind } : undefined,
    orderBy: [{ kind: "asc" }, { sortOrder: "asc" }],
    include: {
      speakers: {
        include: {
          speaker: true,
        },
      },
    },
  });
}

export async function getGalleryImages(limit?: number) {
  return prisma.galleryImage.findMany({
    orderBy: [{ sortOrder: "asc" }, { year: "desc" }],
    take: limit,
  });
}

export async function getPolicyPage(slug: string) {
  return prisma.page.findUnique({
    where: { slug },
  });
}

export async function getAllPolicyPages() {
  return prisma.page.findMany({
    orderBy: { slug: "asc" },
  });
}

export async function getActiveFeeCategories() {
  return prisma.feeCategory.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
  });
}

export async function getActiveAccommodationOptions() {
  return prisma.accommodationOption.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
  });
}
