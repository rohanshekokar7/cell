import { NextRequest, NextResponse } from "next/server";
import { PaymentStatus, RegistrationStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getPaymentProvider } from "@/lib/payments";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const registrationId = String(body?.registrationId || "").trim();
    if (!registrationId) {
      return NextResponse.json({ error: "Missing registrationId" }, { status: 400 });
    }

    const registration = await prisma.registration.findUnique({
      where: { id: registrationId },
    });
    if (!registration) {
      return NextResponse.json({ error: "Registration not found" }, { status: 404 });
    }

    if (registration.status === RegistrationStatus.CONFIRMED) {
      return NextResponse.json(
        { error: "This registration is already confirmed." },
        { status: 400 }
      );
    }

    const provider = getPaymentProvider();
    const amountMinorUnits = Math.max(100, registration.totalAmount * 100);
    const order = await provider.createOrder({
      amountMinorUnits,
      currency: registration.currency,
      receipt: registration.registrationCode,
      notes: {
        registrationId: registration.id,
        registrationCode: registration.registrationCode,
        email: registration.email,
      },
    });

    await prisma.payment.create({
      data: {
        registrationId: registration.id,
        provider: order.provider,
        providerOrderId: order.providerOrderId,
        amount: registration.totalAmount,
        currency: registration.currency,
        status: PaymentStatus.CREATED,
      },
    });

    return NextResponse.json({
      order,
      prefill: {
        name: registration.fullName,
        email: registration.email,
        contact: registration.phone,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to initiate payment order.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
