import { SessionKind, SpeakerTag } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function getSpeakers(filterTag?: SpeakerTag) {
  try {
    return await prisma.speaker.findMany({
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
  } catch {
    return [];
  }
}

export async function getSpeakerBySlug(slug: string) {
  try {
    return await prisma.speaker.findUnique({
      where: { slug },
      include: {
        sessions: {
          include: {
            session: true,
          },
        },
      },
    });
  } catch {
    return null;
  }
}

export async function getTopics(onlyFeatured = false) {
  try {
    return await prisma.topic.findMany({
      where: onlyFeatured ? { featuredOnHome: true } : undefined,
      orderBy: { sortOrder: "asc" },
    });
  } catch {
    return [];
  }
}

export async function getSessions(kind?: SessionKind) {
  try {
    return await prisma.session.findMany({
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
  } catch {
    return [];
  }
}

export async function getGalleryImages(limit?: number) {
  try {
    return await prisma.galleryImage.findMany({
      orderBy: [{ sortOrder: "asc" }, { year: "desc" }],
      take: limit,
    });
  } catch {
    return [];
  }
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
