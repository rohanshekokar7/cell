import { prisma } from "@/lib/prisma";
import { getEventConfig } from "@/lib/event-config";
import { FeesManager } from "@/components/admin/FeesManager";

export const dynamic = "force-dynamic";

export default async function AdminFeesPage() {
  const [event, feeCategories, accommodations] = await Promise.all([
    getEventConfig(),
    prisma.feeCategory.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.accommodationOption.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return (
    <FeesManager
      eventFlags={{
        earlyBirdDeadlineIso: event.earlyBirdDeadline
          ? new Date(event.earlyBirdDeadline).toISOString().slice(0, 16)
          : "",
        defaultCurrency: event.defaultCurrency,
        supportedCurrencies: event.supportedCurrencies,
        accommodationEnabled: event.accommodationEnabled,
        gesPaymentEnabled: event.gesPaymentEnabled,
      }}
      feeCategories={feeCategories}
      accommodations={accommodations}
    />
  );
}
