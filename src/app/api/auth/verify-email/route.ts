import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const token = String(body?.token || "").trim();
    if (!token) {
      return NextResponse.json({ error: "Verification token is missing." }, { status: 400 });
    }

    const record = await prisma.verificationToken.findUnique({ where: { token } });
    if (
      !record ||
      record.purpose !== "EMAIL_VERIFY" ||
      record.usedAt ||
      record.expiresAt < new Date()
    ) {
      return NextResponse.json(
        { error: "This verification link is invalid or has expired." },
        { status: 400 }
      );
    }

    await prisma.$transaction([
      prisma.user.updateMany({
        where: { email: record.email },
        data: { emailVerified: new Date() },
      }),
      prisma.verificationToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
    ]);

    return NextResponse.json({ verified: true });
  } catch {
    return NextResponse.json({ error: "Verification failed." }, { status: 500 });
  }
}
