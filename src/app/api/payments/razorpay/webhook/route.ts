import { NextRequest, NextResponse } from "next/server";
import { PaymentStatus, RegistrationStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getEventConfig } from "@/lib/event-config";
import { getPaymentProvider } from "@/lib/payments";
import { sendTemplatedEmail } from "@/lib/email";
import { formatCurrency } from "@/lib/utils";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature") || "";

    const provider = getPaymentProvider();
    if (!provider.verifyWebhookSignature(rawBody, signature)) {
      return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
    }

    const payload = JSON.parse(rawBody) as {
      event?: string;
      payload?: {
        payment?: {
          entity?: {
            id?: string;
            order_id?: string;
          };
        };
      };
    };

    const orderId = payload.payload?.payment?.entity?.order_id;
    const paymentId = payload.payload?.payment?.entity?.id;
    if (!orderId) {
      return NextResponse.json({ received: true });
    }

    const payment = await prisma.payment.findUnique({
      where: { providerOrderId: orderId },
      include: { registration: true },
    });

    if (!payment) {
      return NextResponse.json({ received: true });
    }

    if (payload.event === "payment.captured") {
      if (payment.status !== PaymentStatus.CAPTURED) {
        await prisma.$transaction([
          prisma.payment.update({
            where: { id: payment.id },
            data: {
              status: PaymentStatus.CAPTURED,
              providerPaymentId: paymentId || payment.providerPaymentId,
              rawPayload: payload as object,
            },
          }),
          prisma.registration.update({
            where: { id: payment.registrationId },
            data: { status: RegistrationStatus.CONFIRMED },
          }),
        ]);

        const event = await getEventConfig();
        await sendTemplatedEmail(
          "registration_confirmation",
          payment.registration.email,
          {
            name: payment.registration.fullName,
            eventName: event.conferenceName,
            registrationCode: payment.registration.registrationCode,
            status: "CONFIRMED",
            amount: formatCurrency(
              payment.registration.totalAmount,
              payment.registration.currency
            ),
            venue: event.venue,
            dates: event.conferenceDatesText,
          },
          {
            subject: `[${event.conferenceName}] Registration Confirmed — ${payment.registration.registrationCode}`,
            html: `<p>Dear ${payment.registration.fullName},</p><p>Registration confirmed: ${payment.registration.registrationCode}</p>`,
            text: `Dear ${payment.registration.fullName},\nRegistration confirmed: ${payment.registration.registrationCode}`,
          }
        );
      }
    } else if (payload.event === "payment.failed") {
      await prisma.$transaction([
        prisma.payment.update({
          where: { id: payment.id },
          data: {
            status: PaymentStatus.FAILED,
            providerPaymentId: paymentId || payment.providerPaymentId,
            rawPayload: payload as object,
          },
        }),
        prisma.registration.update({
          where: { id: payment.registrationId },
          data: { status: RegistrationStatus.FAILED },
        }),
      ]);
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
