"use client";

import * as React from "react";
import Link from "next/link";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, CreditCard, Printer } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

interface CheckoutProps {
  registration: {
    id: string;
    registrationCode: string;
    fullName: string;
    email: string;
    organisation: string | null;
    currency: string;
    participantCount: number;
    unitFee: number;
    accommodationFee: number;
    totalAmount: number;
    isEarlyBird: boolean;
    status: string;
    feeCategoryName: string | null;
    accommodationName: string | null;
    capturedPaymentId: string | null;
  };
  eventName: string;
  isMockMode: boolean;
}

export function CheckoutClient({
  registration,
  eventName,
  isMockMode,
}: CheckoutProps) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(
    registration.status === "FAILED"
      ? "Your previous payment attempt did not complete. Your registration details are preserved — retry below."
      : null
  );
  const [mockOrderId, setMockOrderId] = React.useState<string | null>(null);

  const handleCreateAndPay = async () => {
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ registrationId: registration.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to create payment order.");
        setBusy(false);
        return;
      }

      const { order, prefill } = data;
      if (order.provider === "mock") {
        setMockOrderId(order.providerOrderId);
        setBusy(false);
        return;
      }

      const RazorpayCtor = (
        window as unknown as {
          Razorpay?: new (opts: Record<string, unknown>) => { open: () => void };
        }
      ).Razorpay;

      if (!RazorpayCtor) {
        setErrorMsg("Razorpay checkout script is still loading. Please try again in a moment.");
        setBusy(false);
        return;
      }

      const rzp = new RazorpayCtor({
        key: order.publicKeyId,
        amount: order.amountMinorUnits,
        currency: order.currency,
        name: eventName,
        description: `Registration ${registration.registrationCode}`,
        order_id: order.providerOrderId,
        prefill,
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              registrationId: registration.id,
              providerOrderId: response.razorpay_order_id,
              providerPaymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature,
              outcome: "success",
            }),
          });
          if (verifyRes.ok) {
            router.refresh();
          } else {
            setErrorMsg("Payment verification failed. Please retry.");
          }
          setBusy(false);
        },
        modal: {
          ondismiss: () => setBusy(false),
        },
      });
      rzp.open();
    } catch {
      setErrorMsg("Network error while initiating checkout. Please retry.");
      setBusy(false);
    }
  };

  const handleMockOutcome = async (outcome: "success" | "fail") => {
    if (!mockOrderId) return;
    setBusy(true);
    setErrorMsg(null);
    const res = await fetch("/api/payments/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        registrationId: registration.id,
        providerOrderId: mockOrderId,
        providerPaymentId: `pay_mock_${Date.now()}`,
        signature: "mock_valid_signature",
        outcome,
      }),
    });
    const data = await res.json();
    setBusy(false);
    setMockOrderId(null);
    if (outcome === "fail" || !res.ok) {
      setErrorMsg(data.message || data.error || "Payment failed. Please retry.");
      router.refresh();
      return;
    }
    router.refresh();
  };

  if (registration.status === "CONFIRMED") {
    return (
      <Card className="border-[#a7f3d0] bg-[var(--color-success-bg)]">
        <CardHeader className="space-y-2">
          <div className="flex items-center gap-2 text-[var(--color-success-ink)] font-bold text-xl">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            Registration Confirmed &amp; Receipt
          </div>
          <p className="text-sm text-[var(--color-ink)]">
            A confirmation email and receipt have been sent to <strong>{registration.email}</strong>.
          </p>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="rounded-[var(--radius-lg)] border border-[#a7f3d0] bg-white p-5 space-y-3 text-sm">
            <div className="flex flex-wrap justify-between gap-2 border-b border-[var(--color-border)] pb-3">
              <div>
                <p className="text-xs font-bold uppercase text-[var(--color-ink-muted)]">
                  Registration ID
                </p>
                <p className="font-mono text-lg font-bold text-[var(--color-primary)]">
                  {registration.registrationCode}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-bold uppercase text-[var(--color-ink-muted)]">
                  Payment Reference
                </p>
                <p className="font-mono text-sm font-semibold text-[var(--color-ink)]">
                  {registration.capturedPaymentId || "CONFIRMED"}
                </p>
              </div>
            </div>
            <dl className="space-y-2">
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-[var(--color-ink-muted)]">Delegate</dt>
                <dd className="font-semibold break-words">{registration.fullName}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-[var(--color-ink-muted)]">Category</dt>
                <dd className="font-semibold">
                  {registration.feeCategoryName} × {registration.participantCount}
                </dd>
              </div>
              {registration.accommodationName ? (
                <div className="flex flex-wrap justify-between gap-2">
                  <dt className="text-[var(--color-ink-muted)]">Accommodation</dt>
                  <dd className="font-semibold">{registration.accommodationName}</dd>
                </div>
              ) : null}
              <div className="flex flex-wrap justify-between gap-2 pt-2 border-t border-[var(--color-border)] text-base font-bold text-[var(--color-primary)]">
                <dt>Total Paid</dt>
                <dd>{formatCurrency(registration.totalAmount, registration.currency)}</dd>
              </div>
            </dl>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="secondary" onClick={() => window.print()}>
              <Printer className="h-4 w-4" aria-hidden="true" />
              Print Receipt
            </Button>
            <Link href="/account" className={buttonVariants({ variant: "primary" })}>
              Go to My Account
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {!isMockMode ? (
        <Script
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="afterInteractive"
        />
      ) : null}

      {errorMsg ? (
        <div
          role="alert"
          className="rounded-[var(--radius-md)] border border-[#fecaca] bg-[var(--color-danger-bg)] p-4 flex items-start gap-2.5 text-sm font-medium text-[var(--color-danger-ink)]"
        >
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      ) : null}

      <Card>
        <CardHeader className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-mono text-xs font-bold text-[var(--color-ink-muted)]">
              {registration.registrationCode}
            </p>
            <h2 className="font-display text-2xl font-bold text-[var(--color-primary)]">
              Checkout Summary
            </h2>
          </div>
          <Badge tone={registration.status === "FAILED" ? "danger" : "warning"}>
            {registration.status}
          </Badge>
        </CardHeader>
        <CardContent className="space-y-5">
          <dl className="space-y-2.5 text-sm rounded-[var(--radius-md)] bg-[var(--color-surface-muted)] p-4">
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="text-[var(--color-ink-muted)]">Delegate</dt>
              <dd className="font-semibold break-words">{registration.fullName}</dd>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="text-[var(--color-ink-muted)]">Email</dt>
              <dd className="font-semibold break-all">{registration.email}</dd>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="text-[var(--color-ink-muted)]">Category</dt>
              <dd className="font-semibold">
                {registration.feeCategoryName} ({registration.isEarlyBird ? "Early Bird" : "Regular"})
              </dd>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="text-[var(--color-ink-muted)]">
                Participants ({registration.participantCount})
              </dt>
              <dd className="font-semibold">
                {formatCurrency(
                  registration.unitFee * registration.participantCount,
                  registration.currency
                )}
              </dd>
            </div>
            {registration.accommodationName ? (
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-[var(--color-ink-muted)]">{registration.accommodationName}</dt>
                <dd className="font-semibold">
                  {formatCurrency(registration.accommodationFee, registration.currency)}
                </dd>
              </div>
            ) : null}
            <div className="flex flex-wrap justify-between gap-2 pt-2 border-t border-[var(--color-border)] text-base font-bold text-[var(--color-primary)]">
              <dt>Total Payable</dt>
              <dd>{formatCurrency(registration.totalAmount, registration.currency)}</dd>
            </div>
          </dl>

          {mockOrderId ? (
            <div className="rounded-[var(--radius-lg)] border-2 border-[var(--color-accent)] bg-[var(--color-warning-bg)] p-5 space-y-3">
              <p className="text-sm font-bold text-[var(--color-warning-ink)] break-all">
                Dev / Sandbox Hosted Checkout ({mockOrderId})
              </p>
              <p className="text-xs text-[var(--color-ink)]">
                Razorpay API keys are not configured in this environment. Choose an outcome to test webhook/verification &amp; retry behavior:
              </p>
              <div className="flex flex-wrap gap-3">
                <Button
                  type="button"
                  variant="primary"
                  disabled={busy}
                  onClick={() => handleMockOutcome("success")}
                >
                  Complete Payment (Test Mode)
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  disabled={busy}
                  onClick={() => handleMockOutcome("fail")}
                >
                  Simulate Payment Failure
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                variant="accent"
                size="lg"
                disabled={busy}
                onClick={handleCreateAndPay}
              >
                <CreditCard className="h-4 w-4" aria-hidden="true" />
                {busy
                  ? "Starting Checkout..."
                  : registration.status === "FAILED"
                  ? "Retry Payment"
                  : "Pay Now via Razorpay"}
              </Button>
              <Link
                href="/register/conference"
                className={buttonVariants({ variant: "outline", size: "md" })}
              >
                Edit Registration
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
