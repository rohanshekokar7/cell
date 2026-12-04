import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getEventConfig } from "@/lib/event-config";
import { Badge } from "@/components/ui/badge";
import { CheckoutClient } from "@/components/payments/CheckoutClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Conference Checkout",
  description: "Complete payment or view your registration receipt.",
};

export default async function ConferenceCheckoutPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [registration, event] = await Promise.all([
    prisma.registration.findUnique({
      where: { id },
      include: {
        feeCategory: { select: { name: true } },
        accommodationOption: { select: { name: true } },
        payments: {
          where: { status: "CAPTURED" },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    }),
    getEventConfig(),
  ]);

  if (!registration) {
    notFound();
  }

  const isMockMode = !(
    process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
  );

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12 sm:py-16 space-y-8">
      <header className="space-y-2">
        <Badge tone="accent">{event.conferenceName}</Badge>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--color-primary)]">
          Registration Payment &amp; Receipt
        </h1>
      </header>

      <CheckoutClient
        registration={{
          id: registration.id,
          registrationCode: registration.registrationCode,
          fullName: registration.fullName,
          email: registration.email,
          organisation: registration.organisation,
          currency: registration.currency,
          participantCount: registration.participantCount,
          unitFee: registration.unitFee,
          accommodationFee: registration.accommodationFee,
          totalAmount: registration.totalAmount,
          isEarlyBird: registration.isEarlyBird,
          status: registration.status,
          feeCategoryName: registration.feeCategory?.name ?? null,
          accommodationName: registration.accommodationOption?.name ?? null,
          capturedPaymentId: registration.payments[0]?.providerPaymentId ?? null,
        }}
        eventName={event.conferenceName}
        isMockMode={isMockMode}
      />
    </div>
  );
}
