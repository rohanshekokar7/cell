import { getImportantDates } from "@/lib/event-config";
import { DatesManager } from "@/components/admin/DatesManager";

export const dynamic = "force-dynamic";

export default async function AdminDatesPage() {
  const dates = await getImportantDates();
  return <DatesManager items={dates} />;
}
