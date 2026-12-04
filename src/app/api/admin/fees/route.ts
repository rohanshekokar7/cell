import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { REGISTRATION_ADMIN_ROLES, getAdminActor } from "@/lib/admin-auth";
import { recordAuditLog } from "@/lib/audit";

const feeSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().min(2).max(300),
  earlyBirdInr: z.coerce.number().int().min(0),
  regularInr: z.coerce.number().int().min(0),
  earlyBirdUsd: z.coerce.number().int().min(0),
  regularUsd: z.coerce.number().int().min(0),
  active: z.boolean(),
});

const accSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(2).max(140),
  priceInr: z.coerce.number().int().min(0),
  priceUsd: z.coerce.number().int().min(0),
  active: z.boolean(),
});

export async function PUT(req: NextRequest) {
  const actor = await getAdminActor();
  if (!actor || !REGISTRATION_ADMIN_ROLES.includes(actor.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();

    if (body.target === "eventFlags") {
      const earlyBirdIso = body.earlyBirdDeadlineIso
        ? new Date(body.earlyBirdDeadlineIso)
        : null;
      const updated = await prisma.event.update({
        where: { slug: "default" },
        data: {
          earlyBirdDeadline: earlyBirdIso,
          defaultCurrency: String(body.defaultCurrency || "INR"),
          supportedCurrencies: Array.isArray(body.supportedCurrencies)
            ? body.supportedCurrencies
            : ["INR", "USD"],
          accommodationEnabled: Boolean(body.accommodationEnabled),
          gesPaymentEnabled: Boolean(body.gesPaymentEnabled),
        },
      });
      await recordAuditLog({
        actorId: actor.id,
        action: "EVENT_FEE_FLAGS_UPDATED",
        entityType: "Event",
        entityId: updated.id,
      });
      revalidatePath("/");
      revalidatePath("/register/conference");
      return NextResponse.json({ updated });
    }

    if (body.target === "accommodation") {
      const parsed = accSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Invalid accommodation data" }, { status: 400 });
      }
      const d = parsed.data;
      const updated = await prisma.accommodationOption.update({
        where: { id: d.id },
        data: {
          name: d.name,
          priceInr: d.priceInr,
          priceUsd: d.priceUsd,
          active: d.active,
        },
      });
      revalidatePath("/register/conference");
      return NextResponse.json({ item: updated });
    }

    const parsed = feeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid fee category data" }, { status: 400 });
    }
    const d = parsed.data;
    const updated = await prisma.feeCategory.update({
      where: { id: d.id },
      data: {
        name: d.name,
        description: d.description,
        earlyBirdInr: d.earlyBirdInr,
        regularInr: d.regularInr,
        earlyBirdUsd: d.earlyBirdUsd,
        regularUsd: d.regularUsd,
        active: d.active,
      },
    });
    await recordAuditLog({
      actorId: actor.id,
      action: "FEE_CATEGORY_UPDATED",
      entityType: "FeeCategory",
      entityId: updated.id,
    });
    revalidatePath("/conference");
    revalidatePath("/register/conference");
    return NextResponse.json({ item: updated });
  } catch {
    return NextResponse.json({ error: "Unable to save fee settings." }, { status: 500 });
  }
}
