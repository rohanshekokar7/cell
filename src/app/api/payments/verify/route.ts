import { NextRequest, NextResponse } from "next/server";
import { PaymentStatus, RegistrationStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getEventConfig } from "@/lib/event-config";
import { getPaymentProvider } from "@/lib/payments";
import { sendTemplatedEmail } from "@/lib/email";
import { formatCurrency } from "@/lib/utils";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const registrationId = String(body?.registrationId || "");
    const providerOrderId = String(body?.providerOrderId || "");
    const providerPaymentId = String(body?.providerPaymentId || "");
    const signature = String(body?.signature || "");
    const outcome = String(body?.outcome || "success");

    const payment = await prisma.payment.findUnique({
      where: { providerOrderId },
      include: { registration: true },
    });

    if (!payment || payment.registrationId !== registrationId) {
      return NextResponse.json({ error: "Payment order not found." }, { status: 404 });
    }

    if (outcome === "fail") {
      await prisma.$transaction([
        prisma.payment.update({
          where: { id: payment.id },
          data: { status: PaymentStatus.FAILED, rawPayload: body },
        }),
        prisma.registration.update({
          where: { id: registrationId },
          data: { status: RegistrationStatus.FAILED },
        }),
      ]);
      return NextResponse.json({
        status: "FAILED",
        message: "Payment failed or was cancelled. You can retry without re-entering details.",
      });
    }

    const provider = getPaymentProvider();
    const verified = provider.verifyCheckoutSignature({
      providerOrderId,
      providerPaymentId,
      signature,
    });

    if (!verified) {
      await prisma.$transaction([
        prisma.payment.update({
          where: { id: payment.id },
          data: { status: PaymentStatus.FAILED, rawPayload: body },
        }),
        prisma.registration.update({
          where: { id: registrationId },
          data: { status: RegistrationStatus.FAILED },
        }),
      ]);
      return NextResponse.json(
        { error: "Payment signature verification failed. Please retry." },
        { status: 400 }
      );
    }

    const [, updatedReg] = await prisma.$transaction([
      prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: PaymentStatus.CAPTURED,
          providerPaymentId,
          rawPayload: body,
        },
      }),
      prisma.registration.update({
        where: { id: registrationId },
        data: { status: RegistrationStatus.CONFIRMED },
      }),
    ]);

    const event = await getEventConfig();
    await sendTemplatedEmail(
      "registration_confirmation",
      updatedReg.email,
      {
        name: updatedReg.fullName,
        eventName: event.conferenceName,
        registrationCode: updatedReg.registrationCode,
        status: "CONFIRMED",
        amount: formatCurrency(updatedReg.totalAmount, updatedReg.currency),
        venue: event.venue,
        dates: event.conferenceDatesText,
      },
      {
        subject: `[${event.conferenceName}] Registration Confirmed — ${updatedReg.registrationCode}`,
        html: `<p>Dear ${updatedReg.fullName},</p><p>Payment received. Registration ID: <strong>${updatedReg.registrationCode}</strong></p>`,
        text: `Dear ${updatedReg.fullName},\nPayment received. Registration ID: ${updatedReg.registrationCode}`,
      }
    );

    return NextResponse.json({
      status: "CONFIRMED",
      registrationCode: updatedReg.registrationCode,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to verify payment right now." },
      { status: 500 }
    );
  }
}
