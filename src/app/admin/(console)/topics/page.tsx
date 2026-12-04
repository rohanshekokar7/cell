import { getTopics } from "@/lib/content";
import { TopicsManager } from "@/components/admin/TopicsManager";

export const dynamic = "force-dynamic";

export default async function AdminTopicsPage() {
  const topics = await getTopics(false);
  return <TopicsManager topics={topics} />;
}
