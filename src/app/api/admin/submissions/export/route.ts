import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { SUBMISSION_ADMIN_ROLES, getAdminActor } from "@/lib/admin-auth";
import { csvEscape } from "@/lib/utils";

export async function GET() {
  const actor = await getAdminActor();
  if (!actor || !SUBMISSION_ADMIN_ROLES.includes(actor.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rows = await prisma.submission.findMany({
    orderBy: { submittedAt: "desc" },
    include: {
      topic: { select: { trackCode: true, title: true } },
      coAuthors: { orderBy: { sortOrder: "asc" } },
      files: { orderBy: { uploadedAt: "desc" }, take: 1 },
    },
  });

  const headers = [
    "Submission ID",
    "Title",
    "Track",
    "Type",
    "Status",
    "Corresponding Author",
    "Email",
    "Affiliation",
    "Co-Authors",
    "Keywords",
    "File",
    "Admin Comment",
    "Submitted At",
  ];

  const lines = [
    headers.map(csvEscape).join(","),
    ...rows.map((r) =>
      [
        r.submissionCode,
        r.title,
        `${r.topic.trackCode}: ${r.topic.title}`,
        r.type,
        r.status,
        r.correspondingAuthorName,
        r.correspondingAuthorEmail,
        r.correspondingAuthorAffiliation,
        r.coAuthors.map((c) => `${c.name} <${c.email}> (${c.affiliation})`).join("; "),
        r.keywords.join("; "),
        r.files[0]?.fileName ?? "",
        r.adminComment ?? "",
        r.submittedAt.toISOString(),
      ]
        .map(csvEscape)
        .join(",")
    ),
  ];

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="ges2027-submissions.csv"',
    },
  });
}
