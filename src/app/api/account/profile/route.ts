import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { profileSchema } from "@/lib/schemas/auth";

export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please check your profile fields.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const updated = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        name: parsed.data.name,
        title: parsed.data.title || null,
        phone: parsed.data.phone || null,
        organisation: parsed.data.organisation || null,
        designation: parsed.data.designation || null,
        city: parsed.data.city || null,
        country: parsed.data.country || null,
      },
      select: {
        id: true,
        name: true,
        email: true,
        title: true,
        phone: true,
        organisation: true,
        designation: true,
        city: true,
        country: true,
      },
    });

    return NextResponse.json({ user: updated });
  } catch {
    return NextResponse.json({ error: "Unable to save profile." }, { status: 500 });
  }
}
