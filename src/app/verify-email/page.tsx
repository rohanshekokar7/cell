"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";

function VerifyEmailInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [state, setState] = React.useState<"loading" | "ok" | "error">(
    token ? "loading" : "error"
  );
  const [errorMsg, setErrorMsg] = React.useState(
    token ? "" : "Verification token is missing."
  );

  React.useEffect(() => {
    if (!token) return;
    let cancelled = false;
    fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (cancelled) return;
        if (res.ok) {
          setState("ok");
        } else {
          setState("error");
          setErrorMsg(data.error || "Invalid or expired verification link.");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setState("error");
          setErrorMsg("Network error while verifying email.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <h1 className="font-display text-2xl font-bold text-[var(--color-primary)]">
          Email Verification
        </h1>
      </CardHeader>
      <CardContent className="space-y-4">
        {state === "loading" ? <p className="text-sm">Verifying your email address...</p> : null}
        {state === "ok" ? (
          <>
            <p className="text-sm text-[var(--color-success-ink)] font-medium">
              Your email has been verified. You can now sign in to your account.
            </p>
            <Link href="/login" className={buttonVariants({ variant: "primary" })}>
              Continue to Login
            </Link>
          </>
        ) : null}
        {state === "error" ? (
          <>
            <p className="text-sm text-[var(--color-danger-ink)] font-medium">{errorMsg}</p>
            <Link href="/signup" className={buttonVariants({ variant: "outline" })}>
              Back to Sign Up
            </Link>
          </>
        ) : null}
      </CardContent>
    </Card>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6 py-12 sm:py-16">
      <Suspense fallback={null}>
        <VerifyEmailInner />
      </Suspense>
    </div>
  );
}
