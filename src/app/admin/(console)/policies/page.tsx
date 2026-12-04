import { getAllPolicyPages } from "@/lib/content";
import { PoliciesManager } from "@/components/admin/PoliciesManager";

export const dynamic = "force-dynamic";

export default async function AdminPoliciesPage() {
  const pages = await getAllPolicyPages();
  return <PoliciesManager pages={pages} />;
}
