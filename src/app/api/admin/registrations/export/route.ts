import { NextRequest, NextResponse } from "next/server";
import { EventKind, RegistrationStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { REGISTRATION_ADMIN_ROLES, getAdminActor } from "@/lib/admin-auth";
import { csvEscape } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const actor = await getAdminActor();
  if (!actor || !REGISTRATION_ADMIN_ROLES.includes(actor.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const eventType = req.nextUrl.searchParams.get("eventType");
  const status = req.nextUrl.searchParams.get("status");

  const rows = await prisma.registration.findMany({
    where: {
      ...(eventType && (eventType === "GES" || eventType === "CONFERENCE")
        ? { eventType: eventType as EventKind }
        : {}),
      ...(status &&
      ["PENDING", "CONFIRMED", "CANCELLED", "FAILED"].includes(status)
        ? { status: status as RegistrationStatus }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      feeCategory: { select: { name: true } },
      accommodationOption: { select: { name: true } },
    },
  });

  const headers = [
    "Registration ID",
    "Event",
    "Status",
    "Title",
    "Full Name",
    "Email",
    "Phone",
    "Organisation",
    "Designation",
    "City",
    "Country",
    "Participation Type",
    "Session Interests",
    "Interested In",
    "Category",
    "Participants",
    "Accommodation",
    "Currency",
    "Total Amount",
    "Early Bird",
    "Created At",
  ];

  const lines = [
    headers.map(csvEscape).join(","),
    ...rows.map((r) =>
      [
        r.registrationCode,
        r.eventType,
        r.status,
        r.title,
        r.fullName,
        r.email,
        r.phone,
        r.organisation ?? "",
        r.designation ?? "",
        r.city ?? "",
        r.country,
        r.participationType ?? "",
        r.sessionInterests.join("; "),
        r.interestedIn.join("; "),
        r.feeCategory?.name ?? "",
        r.participantCount,
        r.accommodationOption?.name ?? "None",
        r.currency,
        r.totalAmount,
        r.isEarlyBird ? "Yes" : "No",
        r.createdAt.toISOString(),
      ]
        .map(csvEscape)
        .join(",")
    ),
  ];

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="ges2027-registrations.csv"',
    },
  });
}
