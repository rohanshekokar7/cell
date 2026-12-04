import { redirect } from "next/navigation";
import { getAdminActor } from "@/lib/admin-auth";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminConsoleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const actor = await getAdminActor();
  if (!actor) {
    redirect("/admin/login");
  }

  return (
    <AdminShell actorEmail={actor.email} actorRole={actor.role}>
      {children}
    </AdminShell>
  );
}
