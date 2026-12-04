import { NextRequest, NextResponse } from "next/server";
import { EventKind, RegistrationStatus } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getEventConfig } from "@/lib/event-config";
import { conferenceRegistrationSchema } from "@/lib/schemas/registration";
import { calculateConferenceFee } from "@/lib/pricing";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { formatCurrency, generateReferenceCode } from "@/lib/utils";

export async function POST(req: NextRequest) {
  try {
    const [body, session, event] = await Promise.all([
      req.json(),
      auth(),
      getEventConfig(),
    ]);

    const parsed = conferenceRegistrationSchema.safeParse(body);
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
    const captcha = await verifyTurnstileToken(
      d.turnstileToken,
      req.headers.get("x-forwarded-for")
    );
    if (!captcha.success) {
      return NextResponse.json({ error: captcha.error }, { status: 400 });
    }

    const category = await prisma.feeCategory.findUnique({
      where: { id: d.feeCategoryId },
    });
    if (!category || !category.active) {
      return NextResponse.json(
        { error: "Selected fee category is not available." },
        { status: 400 }
      );
    }

    const accommodation =
      event.accommodationEnabled && d.accommodationOptionId
        ? await prisma.accommodationOption.findUnique({
            where: { id: d.accommodationOptionId },
          })
        : null;

    const feeCalc = calculateConferenceFee({
      category,
      currency: d.currency,
      participantCount: d.participantCount,
      earlyBirdDeadline: event.earlyBirdDeadline,
      accommodation,
      accommodationEnabled: event.accommodationEnabled,
    });

    const email = d.email.toLowerCase();
    const existing = await prisma.registration.findUnique({
      where: { email_eventType: { email, eventType: EventKind.CONFERENCE } },
    });

    if (existing && existing.status === RegistrationStatus.CONFIRMED) {
      return NextResponse.json(
        {
          error:
            "This email already has a confirmed Conference registration. Please sign in to view your receipt.",
          duplicate: true,
        },
        { status: 409 }
      );
    }

    const registrationData = {
      eventType: EventKind.CONFERENCE,
      userId: session?.user?.id ?? existing?.userId ?? null,
      title: d.title,
      fullName: d.fullName,
      email,
      phone: `${d.phoneCountryCode} ${d.phoneNumber}`.trim(),
      organisation: d.organisation,
      designation: d.designation || null,
      city: d.city || null,
      country: d.country,
      participationType: d.participationType,
      sessionInterests: d.sessionInterests,
      howDidYouHear: d.howDidYouHear || null,
      interestedIn: d.interestedIn,
      billingAddress: d.billingAddress || null,
      currency: d.currency,
      participantCount: d.participantCount,
      feeCategoryId: category.id,
      accommodationOptionId: accommodation?.id ?? null,
      unitFee: feeCalc.unitFee,
      accommodationFee: feeCalc.accommodationFee,
      totalAmount: feeCalc.totalAmount,
      isEarlyBird: feeCalc.isEarlyBird,
      status: RegistrationStatus.PENDING,
      consentGiven: true,
      termsAccepted: true,
    };

    const saved = existing
      ? await prisma.registration.update({
          where: { id: existing.id },
          data: registrationData,
        })
      : await prisma.registration.create({
          data: {
            ...registrationData,
            registrationCode: generateReferenceCode("CONF"),
          },
        });

    return NextResponse.json(
      {
        id: saved.id,
        registrationCode: saved.registrationCode,
        totalAmount: saved.totalAmount,
        currency: saved.currency,
        formattedTotal: formatCurrency(saved.totalAmount, saved.currency),
        isEarlyBird: saved.isEarlyBird,
      },
      { status: existing ? 200 : 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to save Conference registration. Your form entries are preserved." },
      { status: 500 }
    );
  }
}
