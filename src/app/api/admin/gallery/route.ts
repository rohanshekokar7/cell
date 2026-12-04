import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { CONTENT_ADMIN_ROLES, getAdminActor } from "@/lib/admin-auth";
import { galleryImageSchema } from "@/lib/schemas/admin-content";

export async function POST(req: NextRequest) {
  const actor = await getAdminActor();
  if (!actor || !CONTENT_ADMIN_ROLES.includes(actor.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const items = Array.isArray(body.items) ? body.items : [body];

    const createdItems = [];
    for (const raw of items) {
      const parsed = galleryImageSchema.safeParse(raw);
      if (!parsed.success) {
        return NextResponse.json({ error: "Invalid gallery item." }, { status: 400 });
      }
      const d = parsed.data;
      const created = await prisma.galleryImage.create({
        data: {
          title: d.title,
          caption: d.caption || null,
          imageUrl: d.imageUrl,
          eventTag: d.eventTag,
          year: d.year,
          sortOrder: d.sortOrder,
        },
      });
      createdItems.push(created);
    }

    revalidatePath("/");
    revalidatePath("/gallery");
    return NextResponse.json({ items: createdItems }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to add gallery images.";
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
    const parsed = galleryImageSchema.safeParse(body);
    if (!parsed.success || !parsed.data.id) {
      return NextResponse.json({ error: "Invalid gallery item." }, { status: 400 });
    }

    const d = parsed.data;
    const updated = await prisma.galleryImage.update({
      where: { id: d.id },
      data: {
        title: d.title,
        caption: d.caption || null,
        imageUrl: d.imageUrl,
        eventTag: d.eventTag,
        year: d.year,
        sortOrder: d.sortOrder,
      },
    });

    revalidatePath("/");
    revalidatePath("/gallery");
    return NextResponse.json({ item: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to update gallery image.";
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

  await prisma.galleryImage.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/gallery");
  return NextResponse.json({ deleted: true });
}
