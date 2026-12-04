import { NextRequest, NextResponse } from "next/server";
import { SubmissionStatus } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { areSubmissionsOpen, getEventConfig, getImportantDates } from "@/lib/event-config";
import { createSubmissionSchema } from "@/lib/schemas/submission";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const existing = await prisma.submission.findUnique({
      where: { id },
      include: { files: true },
    });
    if (!existing || existing.userId !== session.user.id) {
      return NextResponse.json({ error: "Submission not found" }, { status: 404 });
    }

    const [event, dates, body] = await Promise.all([
      getEventConfig(),
      getImportantDates(),
      req.json(),
    ]);

    if (!areSubmissionsOpen(dates).open) {
      return NextResponse.json(
        { error: "The submission deadline has passed. Edits are closed." },
        { status: 403 }
      );
    }

    if (body.action === "withdraw") {
      const updated = await prisma.submission.update({
        where: { id },
        data: { status: SubmissionStatus.WITHDRAWN },
      });
      return NextResponse.json({ item: updated });
    }

    const schema = createSubmissionSchema(event.maxAbstractWords);
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please fix the highlighted fields.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const keywords = d.keywords
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean);

    const updated = await prisma.submission.update({
      where: { id },
      data: {
        title: d.title,
        topicId: d.topicId,
        type: d.type,
        abstract: d.abstract,
        keywords,
        correspondingAuthorName: d.correspondingAuthorName,
        correspondingAuthorEmail: d.correspondingAuthorEmail.toLowerCase(),
        correspondingAuthorAffiliation: d.correspondingAuthorAffiliation,
        coAuthors: {
          deleteMany: {},
          create: d.coAuthors.map((ca, idx) => ({
            name: ca.name,
            email: ca.email.toLowerCase(),
            affiliation: ca.affiliation,
            sortOrder: idx,
          })),
        },
        ...(existing.files[0]?.storageKey !== d.storageKey
          ? {
              files: {
                create: {
                  fileName: d.fileName,
                  fileUrl: d.fileUrl,
                  storageKey: d.storageKey,
                  mimeType: d.mimeType,
                  sizeBytes: d.sizeBytes,
                },
              },
            }
          : {}),
      },
    });

    return NextResponse.json({ item: updated });
  } catch {
    return NextResponse.json({ error: "Unable to update submission." }, { status: 500 });
  }
}
