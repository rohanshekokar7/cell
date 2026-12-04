import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Mail, MapPin, Phone, UserCheck } from "lucide-react";
import { getEventConfig } from "@/lib/event-config";
import { LEGACY_CONTACT_COORDINATOR } from "@/lib/legacy-content";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ContactForm } from "@/components/contact/ContactForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Connect with our team to explore partnerships, sponsorships, and collaboration opportunities.",
};

export default async function ContactPage() {
  const event = await getEventConfig();

  return (
    <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6 py-12 sm:py-16 space-y-10">
      <div>
        <Link href="/" className={buttonVariants({ variant: "ghost", size: "sm" })}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          BACK TO SUMMIT
        </Link>
      </div>

      <header className="max-w-3xl space-y-3">
        <Badge tone="accent">GET IN TOUCH</Badge>
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-[var(--color-primary)]">
          Contact Us
        </h1>
        <p className="text-base sm:text-lg text-[var(--color-ink-muted)]">
          Connect with our team to explore partnerships, sponsorships, and collaboration opportunities.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5 space-y-4">
          <Card>
            <CardHeader>
              <Badge tone="primary" className="w-fit mb-1">
                Coordinator
              </Badge>
              <h2 className="font-display text-xl font-bold text-[var(--color-primary)]">
                {LEGACY_CONTACT_COORDINATOR.name}
              </h2>
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-accent-text)]">
                {LEGACY_CONTACT_COORDINATOR.role}
              </p>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <Mail className="h-4 w-4 text-[var(--color-primary)] mt-1 shrink-0" aria-hidden="true" />
                <a
                  href={`mailto:${LEGACY_CONTACT_COORDINATOR.email}`}
                  className="text-[var(--color-primary)] font-medium hover:underline break-all"
                >
                  {LEGACY_CONTACT_COORDINATOR.email}
                </a>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="h-4 w-4 text-[var(--color-primary)] mt-1 shrink-0" aria-hidden="true" />
                <span className="text-[var(--color-ink)]">{LEGACY_CONTACT_COORDINATOR.phone}</span>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-[var(--color-primary)] mt-1 shrink-0" aria-hidden="true" />
                <span className="text-[var(--color-ink-muted)]">{event.contactAddress}</span>
              </div>
              <div className="pt-2 border-t border-[var(--color-border)] flex items-start gap-2 text-xs text-[var(--color-ink-muted)]">
                <UserCheck className="h-4 w-4 shrink-0 mt-0.5 text-[var(--color-secondary)]" aria-hidden="true" />
                <span>{event.dataRetentionNote}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-7">
          <Card>
            <CardHeader>
              <h2 className="font-display text-xl font-bold text-[var(--color-primary)]">
                Send an Enquiry
              </h2>
            </CardHeader>
            <CardContent>
              <ContactForm />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
