import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { CONTENT_ADMIN_ROLES, getAdminActor } from "@/lib/admin-auth";
import { topicSchema } from "@/lib/schemas/admin-content";
import { slugify } from "@/lib/utils";

export async function POST(req: NextRequest) {
  const actor = await getAdminActor();
  if (!actor || !CONTENT_ADMIN_ROLES.includes(actor.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = topicSchema.safeParse({
      ...body,
      slug: body.slug || slugify(body.title || "topic"),
    });
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid topic payload." }, { status: 400 });
    }

    const d = parsed.data;
    const created = await prisma.topic.create({
      data: {
        trackCode: d.trackCode,
        slug: d.slug,
        title: d.title,
        description: d.description,
        featuredOnHome: d.featuredOnHome,
        sortOrder: d.sortOrder,
      },
    });

    revalidatePath("/");
    revalidatePath("/conference");
    revalidatePath("/submission");
    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to create topic.";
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
    const parsed = topicSchema.safeParse(body);
    if (!parsed.success || !parsed.data.id) {
      return NextResponse.json({ error: "Invalid topic payload." }, { status: 400 });
    }

    const d = parsed.data;
    const updated = await prisma.topic.update({
      where: { id: d.id },
      data: {
        trackCode: d.trackCode,
        slug: d.slug,
        title: d.title,
        description: d.description,
        featuredOnHome: d.featuredOnHome,
        sortOrder: d.sortOrder,
      },
    });

    revalidatePath("/");
    revalidatePath("/conference");
    revalidatePath("/submission");
    return NextResponse.json({ item: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to update topic.";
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

  await prisma.topic.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/conference");
  revalidatePath("/submission");
  return NextResponse.json({ deleted: true });
}
