import { prisma } from "@/lib/prisma";
import { RegistrationsManager } from "@/components/admin/RegistrationsManager";

export const dynamic = "force-dynamic";

export default async function AdminRegistrationsPage() {
  const rows = await prisma.registration.findMany({
    orderBy: { createdAt: "desc" },
    include: { feeCategory: { select: { name: true } } },
  });

  return (
    <RegistrationsManager
      items={rows.map((r) => ({
        id: r.id,
        registrationCode: r.registrationCode,
        eventType: r.eventType,
        status: r.status,
        fullName: r.fullName,
        email: r.email,
        phone: r.phone,
        organisation: r.organisation,
        city: r.city,
        country: r.country,
        participantCount: r.participantCount,
        currency: r.currency,
        totalAmount: r.totalAmount,
        feeCategoryName: r.feeCategory?.name ?? null,
        createdAt: r.createdAt.toISOString(),
      }))}
    />
  );
}
