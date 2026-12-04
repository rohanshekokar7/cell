import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { CONTENT_ADMIN_ROLES, getAdminActor } from "@/lib/admin-auth";
import { sessionSchema } from "@/lib/schemas/admin-content";

export async function POST(req: NextRequest) {
  const actor = await getAdminActor();
  if (!actor || !CONTENT_ADMIN_ROLES.includes(actor.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = sessionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid session payload." }, { status: 400 });
    }

    const d = parsed.data;
    const created = await prisma.session.create({
      data: {
        kind: d.kind,
        title: d.title,
        description: d.description,
        dateText: d.dateText,
        timeText: d.timeText,
        room: d.room,
        seatLimit: d.seatLimit ?? null,
        sortOrder: d.sortOrder,
        speakers: {
          create: d.speakerIds.map((speakerId) => ({ speakerId })),
        },
      },
      include: { speakers: { include: { speaker: true } } },
    });

    revalidatePath("/");
    revalidatePath("/programme");
    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to create session.";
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
    const parsed = sessionSchema.safeParse(body);
    if (!parsed.success || !parsed.data.id) {
      return NextResponse.json({ error: "Invalid session payload." }, { status: 400 });
    }

    const d = parsed.data;
    const updated = await prisma.session.update({
      where: { id: d.id },
      data: {
        kind: d.kind,
        title: d.title,
        description: d.description,
        dateText: d.dateText,
        timeText: d.timeText,
        room: d.room,
        seatLimit: d.seatLimit ?? null,
        sortOrder: d.sortOrder,
        speakers: {
          deleteMany: {},
          create: d.speakerIds.map((speakerId) => ({ speakerId })),
        },
      },
      include: { speakers: { include: { speaker: true } } },
    });

    revalidatePath("/");
    revalidatePath("/programme");
    return NextResponse.json({ item: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to update session.";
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

  await prisma.session.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/programme");
  return NextResponse.json({ deleted: true });
}
