import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getAdminActor } from "@/lib/admin-auth";
import { recordAuditLog } from "@/lib/audit";

const PRIVACY_ROLES: Role[] = [Role.SUPER_ADMIN, Role.REGISTRATION_MANAGER];

export async function GET(req: NextRequest) {
  const actor = await getAdminActor();
  if (!actor || !PRIVACY_ROLES.includes(actor.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const email = (req.nextUrl.searchParams.get("email") || "").trim().toLowerCase();
  if (!email) {
    return NextResponse.json({ error: "Email query parameter required." }, { status: 400 });
  }

  const [user, registrations, submissions, contactMessages, emailsSent] =
    await Promise.all([
      prisma.user.findUnique({
        where: { email },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          title: true,
          phone: true,
          organisation: true,
          designation: true,
          city: true,
          country: true,
          createdAt: true,
        },
      }),
      prisma.registration.findMany({
        where: { email },
        include: { payments: true },
      }),
      prisma.submission.findMany({
        where: { correspondingAuthorEmail: email },
        include: { coAuthors: true, files: true },
      }),
      prisma.contactMessage.findMany({ where: { email } }),
      prisma.outboxEmail.findMany({ where: { to: email } }),
    ]);

  await recordAuditLog({
    actorId: actor.id,
    action: "GDPR_DATA_EXPORT",
    entityType: "User",
    entityId: email,
  });

  return NextResponse.json({
    exportedAt: new Date().toISOString(),
    email,
    user,
    registrations,
    submissions,
    contactMessages,
    emailsSent,
  });
}

export async function DELETE(req: NextRequest) {
  const actor = await getAdminActor();
  if (!actor || !PRIVACY_ROLES.includes(actor.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const email = (req.nextUrl.searchParams.get("email") || "").trim().toLowerCase();
  if (!email) {
    return NextResponse.json({ error: "Email query parameter required." }, { status: 400 });
  }

  if (email === actor.email.toLowerCase()) {
    return NextResponse.json(
      { error: "You cannot delete your own active admin account." },
      { status: 400 }
    );
  }

  const user = await prisma.user.findUnique({ where: { email } });
  const deletedRegs = await prisma.registration.deleteMany({ where: { email } });
  const deletedContacts = await prisma.contactMessage.deleteMany({ where: { email } });
  const deletedOutbox = await prisma.outboxEmail.deleteMany({ where: { to: email } });
  if (user) {
    await prisma.user.delete({ where: { id: user.id } });
  }

  await recordAuditLog({
    actorId: actor.id,
    action: "GDPR_DATA_DELETED",
    entityType: "User",
    entityId: email,
    metadata: {
      deletedUser: Boolean(user),
      deletedRegistrations: deletedRegs.count,
      deletedContacts: deletedContacts.count,
      deletedOutbox: deletedOutbox.count,
    },
  });

  return NextResponse.json({
    deleted: true,
    summary: {
      userRemoved: Boolean(user),
      registrationsRemoved: deletedRegs.count,
      contactsRemoved: deletedContacts.count,
      outboxEmailsRemoved: deletedOutbox.count,
    },
  });
}
