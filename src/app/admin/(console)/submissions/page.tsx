import { prisma } from "@/lib/prisma";
import { SubmissionsManager } from "@/components/admin/SubmissionsManager";

export const dynamic = "force-dynamic";

export default async function AdminSubmissionsPage() {
  const rows = await prisma.submission.findMany({
    orderBy: { submittedAt: "desc" },
    include: {
      topic: { select: { trackCode: true, title: true } },
      coAuthors: { orderBy: { sortOrder: "asc" } },
      files: { orderBy: { uploadedAt: "desc" }, take: 1 },
    },
  });

  return (
    <SubmissionsManager
      items={rows.map((r) => ({
        id: r.id,
        submissionCode: r.submissionCode,
        title: r.title,
        type: r.type,
        status: r.status,
        abstract: r.abstract,
        keywords: r.keywords,
        correspondingAuthorName: r.correspondingAuthorName,
        correspondingAuthorEmail: r.correspondingAuthorEmail,
        correspondingAuthorAffiliation: r.correspondingAuthorAffiliation,
        adminComment: r.adminComment,
        submittedAt: r.submittedAt.toISOString(),
        topicTitle: r.topic.title,
        trackCode: r.topic.trackCode,
        coAuthors: r.coAuthors,
        files: r.files.map((f) => ({
          id: f.id,
          fileName: f.fileName,
          fileUrl: f.fileUrl,
        })),
      }))}
    />
  );
}
