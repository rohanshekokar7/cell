import { NextRequest, NextResponse } from "next/server";
import { EventKind, RegistrationStatus } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getEventConfig } from "@/lib/event-config";
import { gesRegistrationSchema } from "@/lib/schemas/registration";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { generateReferenceCode } from "@/lib/utils";
import { sendTemplatedEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  try {
    const [body, session, event] = await Promise.all([
      req.json(),
      auth(),
      getEventConfig(),
    ]);

    const parsed = gesRegistrationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please fix the highlighted fields.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const captcha = await verifyTurnstileToken(
      parsed.data.turnstileToken,
      req.headers.get("x-forwarded-for")
    );
    if (!captcha.success) {
      return NextResponse.json({ error: captcha.error }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await prisma.registration.findUnique({
      where: { email_eventType: { email, eventType: EventKind.GES } },
    });

    if (existing) {
      return NextResponse.json(
        {
          error:
            "This email is already registered for GES 2027. Please sign in to view your registration.",
          duplicate: true,
        },
        { status: 409 }
      );
    }

    const registrationCode = generateReferenceCode("GES");
    const status = event.gesPaymentEnabled
      ? RegistrationStatus.PENDING
      : RegistrationStatus.CONFIRMED;

    const created = await prisma.registration.create({
      data: {
        registrationCode,
        eventType: EventKind.GES,
        userId: session?.user?.id ?? null,
        title: parsed.data.title,
        fullName: parsed.data.fullName,
        email,
        phone: `${parsed.data.phoneCountryCode} ${parsed.data.phoneNumber}`.trim(),
        organisation: parsed.data.organisation || null,
        city: parsed.data.city || null,
        country: parsed.data.country,
        currency: event.defaultCurrency,
        participantCount: 1,
        unitFee: 0,
        accommodationFee: 0,
        totalAmount: 0,
        status,
        consentGiven: true,
        termsAccepted: true,
      },
    });

    await sendTemplatedEmail(
      "registration_confirmation",
      created.email,
      {
        name: created.fullName,
        eventName: event.gesName,
        registrationCode: created.registrationCode,
        status: created.status,
        amount: event.gesPaymentEnabled ? "Payment Pending" : "Free",
        venue: event.venue,
        dates: event.gesDatesText,
      },
      {
        subject: `[${event.gesName}] Registration Confirmed — ${created.registrationCode}`,
        html: `<p>Dear ${created.fullName},</p><p>Registration ID: <strong>${created.registrationCode}</strong></p>`,
        text: `Dear ${created.fullName},\nRegistration ID: ${created.registrationCode}`,
      }
    );

    return NextResponse.json(
      {
        id: created.id,
        registrationCode: created.registrationCode,
        status: created.status,
        paymentRequired: event.gesPaymentEnabled,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to complete GES registration right now." },
      { status: 500 }
    );
  }
}
