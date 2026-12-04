import { getEventConfig } from "@/lib/event-config";
import { ContentManager } from "@/components/admin/ContentManager";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  const event = await getEventConfig();
  return <ContentManager event={event} />;
}
