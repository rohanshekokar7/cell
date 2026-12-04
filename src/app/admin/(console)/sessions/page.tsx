import { getSessions, getSpeakers } from "@/lib/content";
import { SessionsManager } from "@/components/admin/SessionsManager";

export const dynamic = "force-dynamic";

export default async function AdminSessionsPage() {
  const [sessions, speakers] = await Promise.all([getSessions(), getSpeakers()]);
  return <SessionsManager sessions={sessions} allSpeakers={speakers} />;
}
