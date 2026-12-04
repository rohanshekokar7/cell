import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { CONTENT_ADMIN_ROLES, getAdminActor } from "@/lib/admin-auth";
import { eventContentSchema } from "@/lib/schemas/admin-content";

export async function PUT(req: NextRequest) {
  const actor = await getAdminActor();
  if (!actor || !CONTENT_ADMIN_ROLES.includes(actor.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = eventContentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", fieldErrors: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const socialLinks = JSON.parse(d.socialLinksJson);
    const conferenceFactBlock = JSON.parse(d.conferenceFactBlockJson);
    const conferenceCounters = JSON.parse(d.conferenceCountersJson);
    const benefits = JSON.parse(d.benefitsJson);
    const partnerLogos = JSON.parse(d.partnerLogosJson);
    const whoShouldAttendItems = d.whoShouldAttendItemsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const updated = await prisma.event.update({
      where: { slug: "default" },
      data: {
        gesName: d.gesName,
        conferenceName: d.conferenceName,
        tagline: d.tagline,
        gesDatesText: d.gesDatesText,
        conferenceDatesText: d.conferenceDatesText,
        venue: d.venue,
        cityCountry: d.cityCountry,
        timezone: d.timezone,
        brochureUrl: d.brochureUrl,
        contactEmail: d.contactEmail,
        contactPhone: d.contactPhone,
        contactAddress: d.contactAddress,
        aboutGesTitle: d.aboutGesTitle,
        aboutGesText: d.aboutGesText,
        aboutGesImage: d.aboutGesImage,
        aboutConfTitle: d.aboutConfTitle,
        aboutConfText: d.aboutConfText,
        aboutConfImage: d.aboutConfImage,
        conferenceScopeText: d.conferenceScopeText,
        whoShouldAttendImage: d.whoShouldAttendImage,
        footerAbout: d.footerAbout,
        dataRetentionNote: d.dataRetentionNote,
        maxAbstractWords: d.maxAbstractWords,
        maxFileSizeMb: d.maxFileSizeMb,
        gesPaymentEnabled: d.gesPaymentEnabled,
        accommodationEnabled: d.accommodationEnabled,
        socialLinks,
        conferenceFactBlock,
        conferenceCounters,
        whoShouldAttendItems,
        benefits,
        partnerLogos,
      },
    });

    revalidatePath("/", "layout");
    revalidatePath("/about");
    revalidatePath("/conference");
    revalidatePath("/contact");

    return NextResponse.json({ event: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to save event content.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
