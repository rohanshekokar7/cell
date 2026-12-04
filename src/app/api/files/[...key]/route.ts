import fs from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isAdminRole } from "@/lib/admin-auth";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ key: string[] }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { key } = await context.params;
  const storageKey = key.join("/");
  if (!storageKey || storageKey.includes("..")) {
    return NextResponse.json({ error: "Invalid file path" }, { status: 400 });
  }

  const fileRecord = await prisma.submissionFile.findFirst({
    where: { storageKey },
    include: { submission: { select: { userId: true } } },
  });

  if (!fileRecord) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }

  const isOwner = fileRecord.submission.userId === session.user.id;
  const isAdmin = isAdminRole(session.user.role);
  if (!isOwner && !isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const diskPath = path.join(process.cwd(), "storage", "uploads", storageKey);
  try {
    const data = await fs.readFile(diskPath);
    return new NextResponse(new Uint8Array(data), {
      status: 200,
      headers: {
        "Content-Type": fileRecord.mimeType,
        "Content-Disposition": `attachment; filename="${fileRecord.fileName.replace(/"/g, "")}"`,
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "File missing from storage" }, { status: 404 });
  }
}
