import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { CONTENT_ADMIN_ROLES, getAdminActor } from "@/lib/admin-auth";
import { speakerSchema } from "@/lib/schemas/admin-content";
import { slugify } from "@/lib/utils";

export async function POST(req: NextRequest) {
  const actor = await getAdminActor();
  if (!actor || !CONTENT_ADMIN_ROLES.includes(actor.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = speakerSchema.safeParse({
      ...body,
      slug: body.slug || slugify(body.name || "speaker"),
    });
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", fieldErrors: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const created = await prisma.speaker.create({
      data: {
        name: d.name,
        slug: d.slug,
        designation: d.designation,
        organisation: d.organisation,
        bio: d.bio,
        photoUrl: d.photoUrl,
        roleTag: d.roleTag,
        sessionTitle: d.sessionTitle || null,
        sortOrder: d.sortOrder,
        featured: d.featured,
      },
    });

    revalidatePath("/");
    revalidatePath("/speakers");
    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to create speaker.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PUT(req: NextRequest) {
  const actor = await getAdminActor();
  if (!actor || !CONTENT_ADMIN_ROLES.includes(actor.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = speakerSchema.safeParse(body);
    if (!parsed.success || !parsed.data.id) {
      return NextResponse.json({ error: "Invalid speaker payload." }, { status: 400 });
    }

    const d = parsed.data;
    const updated = await prisma.speaker.update({
      where: { id: d.id },
      data: {
        name: d.name,
        slug: d.slug,
        designation: d.designation,
        organisation: d.organisation,
        bio: d.bio,
        photoUrl: d.photoUrl,
        roleTag: d.roleTag,
        sessionTitle: d.sessionTitle || null,
        sortOrder: d.sortOrder,
        featured: d.featured,
      },
    });

    revalidatePath("/");
    revalidatePath("/speakers");
    revalidatePath(`/speakers/${updated.slug}`);
    return NextResponse.json({ item: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to update speaker.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const actor = await getAdminActor();
  if (!actor || !CONTENT_ADMIN_ROLES.includes(actor.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await prisma.speaker.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/speakers");
  return NextResponse.json({ deleted: true });
}
