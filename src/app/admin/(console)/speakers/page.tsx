import { getSpeakers } from "@/lib/content";
import { SpeakersManager } from "@/components/admin/SpeakersManager";

export const dynamic = "force-dynamic";

export default async function AdminSpeakersPage() {
  const speakers = await getSpeakers();
  return <SpeakersManager speakers={speakers} />;
}
