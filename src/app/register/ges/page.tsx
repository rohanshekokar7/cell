import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getEventConfig } from "@/lib/event-config";
import { Badge } from "@/components/ui/badge";
import { GesRegistrationForm } from "@/components/forms/GesRegistrationForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "GES Registration",
  description: "Single-page registration for Global Entrepreneurship Summit 2027.",
};

export default async function GesRegisterPage() {
  const [event, session] = await Promise.all([getEventConfig(), auth()]);
  const userProfile = session?.user?.id
    ? await prisma.user.findUnique({
        where: { id: session.user.id },
        select: {
          title: true,
          name: true,
          email: true,
          organisation: true,
          city: true,
          country: true,
        },
      })
    : null;

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12 sm:py-16 space-y-8">
      <header className="space-y-3">
        <Badge tone="success">
          {event.gesPaymentEnabled ? "Summit Pass" : "Free Registration"}
        </Badge>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--color-primary)]">
          {event.gesName} — Registration
        </h1>
        <p className="text-base text-[var(--color-ink-muted)]">
          Dates: {event.gesDatesText} · Venue: {event.venue} ({event.timezone})
        </p>
      </header>

      <GesRegistrationForm eventName={event.gesName} prefill={userProfile} />
    </div>
  );
}
