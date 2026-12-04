import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { ImportantDateKind } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { CONTENT_ADMIN_ROLES, getAdminActor } from "@/lib/admin-auth";
import { importantDateSchema } from "@/lib/schemas/admin-content";
import { slugify } from "@/lib/utils";

export async function POST(req: NextRequest) {
  const actor = await getAdminActor();
  if (!actor || !CONTENT_ADMIN_ROLES.includes(actor.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = importantDateSchema.safeParse({
      ...body,
      slug: body.slug || slugify(body.label || "milestone"),
    });
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", fieldErrors: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const parsedDate = d.dateIso ? new Date(d.dateIso) : null;
    if (d.dateIso && (!parsedDate || Number.isNaN(parsedDate.getTime()))) {
      return NextResponse.json({ error: "Invalid ISO date value." }, { status: 400 });
    }

    const created = await prisma.importantDate.create({
      data: {
        slug: d.slug,
        label: d.label,
        description: d.description || null,
        date: parsedDate,
        displayDate: d.displayDate,
        targetRoute: d.targetRoute,
        kind: d.kind,
        showInDeadlineBar: d.showInDeadlineBar,
        showOnTimeline: d.showOnTimeline,
        sortOrder: d.sortOrder,
      },
    });

    if (created.kind === ImportantDateKind.EARLY_BIRD_DEADLINE) {
      await prisma.event.updateMany({
        where: { slug: "default" },
        data: { earlyBirdDeadline: parsedDate },
      });
    }

    revalidatePath("/", "layout");
    revalidatePath("/submission");
    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to create date.";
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
    const parsed = importantDateSchema.safeParse(body);
    if (!parsed.success || !parsed.data.id) {
      return NextResponse.json({ error: "Invalid milestone payload." }, { status: 400 });
    }

    const d = parsed.data;
    const parsedDate = d.dateIso ? new Date(d.dateIso) : null;
    if (d.dateIso && (!parsedDate || Number.isNaN(parsedDate.getTime()))) {
      return NextResponse.json({ error: "Invalid ISO date value." }, { status: 400 });
    }

    const updated = await prisma.importantDate.update({
      where: { id: d.id },
      data: {
        slug: d.slug,
        label: d.label,
        description: d.description || null,
        date: parsedDate,
        displayDate: d.displayDate,
        targetRoute: d.targetRoute,
        kind: d.kind,
        showInDeadlineBar: d.showInDeadlineBar,
        showOnTimeline: d.showOnTimeline,
        sortOrder: d.sortOrder,
      },
    });

    if (updated.kind === ImportantDateKind.EARLY_BIRD_DEADLINE) {
      await prisma.event.updateMany({
        where: { slug: "default" },
        data: { earlyBirdDeadline: parsedDate },
      });
    }

    revalidatePath("/", "layout");
    revalidatePath("/submission");
    return NextResponse.json({ item: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to update date.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const actor = await getAdminActor();
  if (!actor || !CONTENT_ADMIN_ROLES.includes(actor.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  await prisma.importantDate.delete({ where: { id } });
  revalidatePath("/", "layout");
  revalidatePath("/submission");
  return NextResponse.json({ deleted: true });
}
