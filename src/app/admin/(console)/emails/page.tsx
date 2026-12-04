import { prisma } from "@/lib/prisma";
import { EmailTemplatesManager } from "@/components/admin/EmailTemplatesManager";

export const dynamic = "force-dynamic";

export default async function AdminEmailsPage() {
  const [templates, outbox] = await Promise.all([
    prisma.emailTemplate.findMany({ orderBy: { key: "asc" } }),
    prisma.outboxEmail.findMany({ orderBy: { createdAt: "desc" }, take: 15 }),
  ]);

  return (
    <EmailTemplatesManager
      templates={templates}
      outbox={outbox.map((o) => ({
        id: o.id,
        to: o.to,
        subject: o.subject,
        provider: o.provider,
        createdAt: o.createdAt.toISOString(),
      }))}
    />
  );
}
