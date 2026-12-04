"use client";

import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { z } from "zod";
import { signupSchema } from "@/lib/schemas/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { TurnstileField } from "@/components/ui/turnstile-field";

type SignupValues = z.infer<typeof signupSchema>;

export default function SignupPage() {
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [doneMsg, setDoneMsg] = React.useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = React.useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = async (values: SignupValues) => {
    setServerError(null);
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...values, turnstileToken }),
    });
    const data = await res.json();
    if (!res.ok) {
      setServerError(data.error || "Unable to create account.");
      return;
    }
    setDoneMsg(data.message);
  };

  return (
    <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6 py-12 sm:py-16">
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--color-primary)]">
            Create Account
          </h1>
          <p className="text-sm text-[var(--color-ink-muted)]">
            Sign up to submit papers, track editorial decisions, and manage registrations.
          </p>
        </CardHeader>
        <CardContent>
          {doneMsg ? (
            <div
              role="status"
              className="rounded-[var(--radius-md)] border border-[#a7f3d0] bg-[var(--color-success-bg)] p-4 space-y-3"
            >
              <p className="flex items-center gap-2 font-bold text-[var(--color-success-ink)]">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                Verification Email Sent
              </p>
              <p className="text-sm text-[var(--color-ink)]">{doneMsg}</p>
              <Link
                href="/login"
                className="inline-block text-sm font-semibold text-[var(--color-primary)] hover:underline"
              >
                Go to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
              {serverError ? (
                <div
                  role="alert"
                  className="rounded-[var(--radius-md)] border border-[#fecaca] bg-[var(--color-danger-bg)] p-3 text-sm font-medium text-[var(--color-danger-ink)]"
                >
                  {serverError}
                </div>
              ) : null}

              <div>
                <Label htmlFor="signup-name" required>
                  Full Name
                </Label>
                <Input
                  id="signup-name"
                  autoComplete="name"
                  aria-invalid={Boolean(errors.name)}
                  {...register("name")}
                />
                {errors.name ? (
                  <p className="mt-1 text-xs font-medium text-[#b91c1c]">{errors.name.message}</p>
                ) : null}
              </div>

              <div>
                <Label htmlFor="signup-email" required>
                  Email Address
                </Label>
                <Input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  aria-invalid={Boolean(errors.email)}
                  {...register("email")}
                />
                {errors.email ? (
                  <p className="mt-1 text-xs font-medium text-[#b91c1c]">{errors.email.message}</p>
                ) : null}
              </div>

              <div>
                <Label htmlFor="signup-password" required>
                  Password (min 8 chars, letters &amp; numbers)
                </Label>
                <Input
                  id="signup-password"
                  type="password"
                  autoComplete="new-password"
                  aria-invalid={Boolean(errors.password)}
                  {...register("password")}
                />
                {errors.password ? (
                  <p className="mt-1 text-xs font-medium text-[#b91c1c]">{errors.password.message}</p>
                ) : null}
              </div>

              <TurnstileField onToken={setTurnstileToken} />

              <Button type="submit" variant="primary" size="lg" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Creating account..." : "Sign Up"}
              </Button>

              <p className="text-center text-sm text-[var(--color-ink-muted)] pt-2 border-t border-[var(--color-border)]">
                Already have an account?{" "}
                <Link href="/login" className="font-semibold text-[var(--color-primary)] hover:underline">
                  Sign in
                </Link>
              </p>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
