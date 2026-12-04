import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const eventName = String(body?.eventName || "").slice(0, 64);
    const path = String(body?.path || "/").slice(0, 200);
    const step = body?.step ? String(body.step).slice(0, 64) : null;
    if (!eventName) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    await prisma.analyticsEvent.create({
      data: {
        eventName,
        path,
        step,
        metadata: typeof body?.metadata === "object" && body.metadata !== null ? body.metadata : {},
      },
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
