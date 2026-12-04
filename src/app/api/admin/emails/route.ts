import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { CONTENT_ADMIN_ROLES, getAdminActor } from "@/lib/admin-auth";
import { recordAuditLog } from "@/lib/audit";

const tplSchema = z.object({
  id: z.string().min(1),
  subject: z.string().trim().min(2).max(240),
  bodyHtml: z.string().trim().min(5).max(15000),
  bodyText: z.string().trim().min(5).max(15000),
});

export async function PUT(req: NextRequest) {
  const actor = await getAdminActor();
  if (!actor || !CONTENT_ADMIN_ROLES.includes(actor.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = tplSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid email template payload." }, { status: 400 });
    }

    const updated = await prisma.emailTemplate.update({
      where: { id: parsed.data.id },
      data: {
        subject: parsed.data.subject,
        bodyHtml: parsed.data.bodyHtml,
        bodyText: parsed.data.bodyText,
      },
    });

    await recordAuditLog({
      actorId: actor.id,
      action: "EMAIL_TEMPLATE_UPDATED",
      entityType: "EmailTemplate",
      entityId: updated.id,
      metadata: { key: updated.key },
    });

    return NextResponse.json({ item: updated });
  } catch {
    return NextResponse.json({ error: "Unable to save template." }, { status: 500 });
  }
}
