import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { CONTENT_ADMIN_ROLES, getAdminActor } from "@/lib/admin-auth";
import { policyPageSchema } from "@/lib/schemas/admin-content";

export async function PUT(req: NextRequest) {
  const actor = await getAdminActor();
  if (!actor || !CONTENT_ADMIN_ROLES.includes(actor.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = policyPageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid policy page payload." }, { status: 400 });
    }

    const d = parsed.data;
    const updated = await prisma.page.upsert({
      where: { slug: d.slug },
      update: {
        title: d.title,
        summary: d.summary || null,
        contentMarkdown: d.contentMarkdown,
        templateFileUrl: d.templateFileUrl || null,
      },
      create: {
        slug: d.slug,
        title: d.title,
        summary: d.summary || null,
        contentMarkdown: d.contentMarkdown,
        templateFileUrl: d.templateFileUrl || null,
      },
    });

    revalidatePath(`/policies/${d.slug}`);
    return NextResponse.json({ item: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to update policy page.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
