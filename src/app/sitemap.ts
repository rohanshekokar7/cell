import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const staticRoutes = [
    "",
    "/about",
    "/sponsors",
    "/speakers",
    "/programme",
    "/conference",
    "/submission",
    "/gallery",
    "/register",
    "/register/ges",
    "/register/conference",
    "/contact",
    "/policies/terms",
    "/policies/privacy",
    "/policies/code-of-conduct",
    "/policies/guidelines",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1.0 : 0.7,
  }));

  try {
    const speakers = await prisma.speaker.findMany({
      select: { slug: true, updatedAt: true },
    });
    const speakerRoutes = speakers.map((s) => ({
      url: `${baseUrl}/speakers/${s.slug}`,
      lastModified: s.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    }));
    return [...staticRoutes, ...speakerRoutes];
  } catch {
    return staticRoutes;
  }
}
