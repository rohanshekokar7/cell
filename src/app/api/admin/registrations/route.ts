import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { RegistrationStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { REGISTRATION_ADMIN_ROLES, getAdminActor } from "@/lib/admin-auth";
import { getEventConfig } from "@/lib/event-config";
import { sendTemplatedEmail } from "@/lib/email";
import { formatCurrency } from "@/lib/utils";
import { recordAuditLog } from "@/lib/audit";

const patchSchema = z.object({
  id: z.string().min(1),
  status: z.nativeEnum(RegistrationStatus),
  fullName: z.string().trim().min(2).max(140),
  organisation: z.string().trim().max(160).optional().nullable(),
  city: z.string().trim().max(100).optional().nullable(),
});

export async function PATCH(req: NextRequest) {
  const actor = await getAdminActor();
  if (!actor || !REGISTRATION_ADMIN_ROLES.includes(actor.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid registration update." }, { status: 400 });
    }

    const updated = await prisma.registration.update({
      where: { id: parsed.data.id },
      data: {
        status: parsed.data.status,
        fullName: parsed.data.fullName,
        organisation: parsed.data.organisation || null,
        city: parsed.data.city || null,
      },
    });

    await recordAuditLog({
      actorId: actor.id,
      action: "REGISTRATION_UPDATED",
      entityType: "Registration",
      entityId: updated.id,
      metadata: { status: updated.status },
    });

    revalidatePath("/admin/registrations");
    revalidatePath("/account");
    return NextResponse.json({ item: updated });
  } catch {
    return NextResponse.json({ error: "Unable to update registration." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const actor = await getAdminActor();
  if (!actor || !REGISTRATION_ADMIN_ROLES.includes(actor.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const id = String(body?.id || "");
    const reg = await prisma.registration.findUnique({ where: { id } });
    if (!reg) {
      return NextResponse.json({ error: "Registration not found" }, { status: 404 });
    }

    const event = await getEventConfig();
    const eventName =
      reg.eventType === "GES" ? event.gesName : event.conferenceName;
    const dates =
      reg.eventType === "GES" ? event.gesDatesText : event.conferenceDatesText;

    await sendTemplatedEmail(
      "registration_confirmation",
      reg.email,
      {
        name: reg.fullName,
        eventName,
        registrationCode: reg.registrationCode,
        status: reg.status,
        amount:
          reg.totalAmount === 0
            ? "Free"
            : formatCurrency(reg.totalAmount, reg.currency),
        venue: event.venue,
        dates,
      },
      {
        subject: `[${eventName}] Registration Confirmation — ${reg.registrationCode}`,
        html: `<p>Dear ${reg.fullName},</p><p>Registration ID: ${reg.registrationCode} (${reg.status})</p>`,
        text: `Dear ${reg.fullName},\nRegistration ID: ${reg.registrationCode} (${reg.status})`,
      }
    );

    await recordAuditLog({
      actorId: actor.id,
      action: "REGISTRATION_EMAIL_RESENT",
      entityType: "Registration",
      entityId: reg.id,
      metadata: { email: reg.email },
    });

    return NextResponse.json({ resent: true });
  } catch {
    return NextResponse.json({ error: "Unable to resend confirmation." }, { status: 500 });
  }
}
