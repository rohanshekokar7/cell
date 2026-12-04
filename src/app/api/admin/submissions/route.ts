import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { SubmissionStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { SUBMISSION_ADMIN_ROLES, getAdminActor } from "@/lib/admin-auth";
import { getEventConfig } from "@/lib/event-config";
import { sendTemplatedEmail } from "@/lib/email";
import { recordAuditLog } from "@/lib/audit";

const updateSchema = z.object({
  id: z.string().min(1),
  status: z.nativeEnum(SubmissionStatus),
  adminComment: z.string().max(2000).optional().nullable(),
});

export async function PATCH(req: NextRequest) {
  const actor = await getAdminActor();
  if (!actor || !SUBMISSION_ADMIN_ROLES.includes(actor.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid submission status update." }, { status: 400 });
    }

    const { id, status, adminComment } = parsed.data;
    const updated = await prisma.submission.update({
      where: { id },
      data: {
        status,
        adminComment: adminComment ?? null,
      },
    });

    await recordAuditLog({
      actorId: actor.id,
      action: "SUBMISSION_STATUS_UPDATED",
      entityType: "Submission",
      entityId: updated.id,
      metadata: { status, hasComment: Boolean(adminComment) },
    });

    const event = await getEventConfig();
    await sendTemplatedEmail(
      "submission_status_change",
      updated.correspondingAuthorEmail,
      {
        name: updated.correspondingAuthorName,
        title: updated.title,
        submissionCode: updated.submissionCode,
        status: updated.status.replace(/_/g, " "),
        comment: updated.adminComment || "No additional comments provided.",
      },
      {
        subject: `[${event.conferenceName}] Status Update for ${updated.submissionCode}: ${updated.status}`,
        html: `<p>Dear ${updated.correspondingAuthorName},</p><p>Status: <strong>${updated.status}</strong></p>`,
        text: `Dear ${updated.correspondingAuthorName},\nStatus: ${updated.status}`,
      }
    );

    revalidatePath("/account");
    revalidatePath("/admin/submissions");
    return NextResponse.json({ item: updated });
  } catch {
    return NextResponse.json({ error: "Unable to update submission." }, { status: 500 });
  }
}
