"use client";

import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { forgotPasswordSchema } from "@/lib/schemas/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";

type ForgotValues = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {
  const [message, setMessage] = React.useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotValues>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (values: ForgotValues) => {
    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const data = await res.json();
    setMessage(data.message || data.error || "Request processed.");
  };

  return (
    <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6 py-12 sm:py-16">
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="space-y-1">
          <h1 className="font-display text-2xl font-bold text-[var(--color-primary)]">
            Forgot Password
          </h1>
          <p className="text-sm text-[var(--color-ink-muted)]">
            Enter your account email and we will send you a password reset link.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {message ? (
            <div role="status" className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-3.5 text-sm">
              {message}
            </div>
          ) : null}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <div>
              <Label htmlFor="fp-email" required>
                Email Address
              </Label>
              <Input id="fp-email" type="email" {...register("email")} />
              {errors.email ? (
                <p className="mt-1 text-xs font-medium text-[#b91c1c]">{errors.email.message}</p>
              ) : null}
            </div>
            <Button type="submit" variant="primary" size="lg" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Sending..." : "Send Reset Link"}
            </Button>
          </form>

          <p className="text-center text-sm">
            <Link href="/login" className="font-semibold text-[var(--color-primary)] hover:underline">
              Back to Sign In
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
