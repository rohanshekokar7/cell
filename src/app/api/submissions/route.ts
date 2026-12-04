import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { areSubmissionsOpen, getEventConfig, getImportantDates } from "@/lib/event-config";
import { createSubmissionSchema } from "@/lib/schemas/submission";
import { generateReferenceCode } from "@/lib/utils";
import { sendTemplatedEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Please log in to submit a paper." }, { status: 401 });
    }

    const [event, dates, body] = await Promise.all([
      getEventConfig(),
      getImportantDates(),
      req.json(),
    ]);

    const submissionState = areSubmissionsOpen(dates);
    if (!submissionState.open) {
      return NextResponse.json(
        { error: "Submissions are currently closed." },
        { status: 403 }
      );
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
    const topic = await prisma.topic.findUnique({ where: { id: d.topicId } });
    if (!topic) {
      return NextResponse.json({ error: "Selected track not found." }, { status: 400 });
    }

    const keywords = d.keywords
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean);

    const submissionCode = generateReferenceCode("SUB");

    const created = await prisma.submission.create({
      data: {
        submissionCode,
        userId: session.user.id,
        title: d.title,
        topicId: topic.id,
        type: d.type,
        abstract: d.abstract,
        keywords,
        correspondingAuthorName: d.correspondingAuthorName,
        correspondingAuthorEmail: d.correspondingAuthorEmail.toLowerCase(),
        correspondingAuthorAffiliation: d.correspondingAuthorAffiliation,
        originalityDeclared: true,
        consentGiven: true,
        coAuthors: {
          create: d.coAuthors.map((ca, idx) => ({
            name: ca.name,
            email: ca.email.toLowerCase(),
            affiliation: ca.affiliation,
            sortOrder: idx,
          })),
        },
        files: {
          create: {
            fileName: d.fileName,
            fileUrl: d.fileUrl,
            storageKey: d.storageKey,
            mimeType: d.mimeType,
            sizeBytes: d.sizeBytes,
          },
        },
      },
    });

    await sendTemplatedEmail(
      "submission_confirmation",
      created.correspondingAuthorEmail,
      {
        name: created.correspondingAuthorName,
        title: created.title,
        submissionCode: created.submissionCode,
        track: `${topic.trackCode}: ${topic.title}`,
        status: created.status,
      },
      {
        subject: `[${event.conferenceName}] Submission Received — ${created.submissionCode}`,
        html: `<p>Dear ${created.correspondingAuthorName},</p><p>Submission ID: <strong>${created.submissionCode}</strong></p>`,
        text: `Dear ${created.correspondingAuthorName},\nSubmission ID: ${created.submissionCode}`,
      }
    );

    return NextResponse.json(
      {
        id: created.id,
        submissionCode: created.submissionCode,
        status: created.status,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to submit paper right now. Your inputs are preserved." },
      { status: 500 }
    );
  }
}
