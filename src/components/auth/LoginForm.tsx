"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "@/lib/schemas/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { z } from "zod";

type LoginValues = z.infer<typeof loginSchema>;

export function LoginForm({
  googleEnabled,
  isAdminLogin = false,
}: {
  googleEnabled: boolean;
  isAdminLogin?: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || (isAdminLogin ? "/admin" : "/account");
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginValues) => {
    setErrorMsg(null);
    const res = await signIn("credentials", {
      email: values.email,
      password: values.password,
      loginScope: isAdminLogin ? "admin" : "user",
      redirect: false,
    });

    if (res?.error) {
      if (res.code === "account_locked") {
        setErrorMsg("Account temporarily locked due to repeated failed attempts. Try again in 15 minutes or reset your password.");
      } else if (res.code === "email_not_verified") {
        setErrorMsg("Please verify your email address via the confirmation link before logging in.");
      } else if (res.code === "rate_limited") {
        setErrorMsg("Too many login attempts. Please wait a few minutes and try again.");
      } else if (res.code === "admin_denied") {
        setErrorMsg("This account does not have administrator privileges.");
      } else {
        setErrorMsg("Invalid email or password.");
      }
      return;
    }

    router.push(callbackUrl);
    router.refresh();
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--color-primary)]">
          {isAdminLogin ? "Admin Portal Login" : "Sign In"}
        </h1>
        <p className="text-sm text-[var(--color-ink-muted)]">
          {isAdminLogin
            ? "Sign in with an authorized Secretariat or Reviewer role."
            : "Access your GES 2027 submissions, registrations, and profile."}
        </p>
      </CardHeader>
      <CardContent className="space-y-5">
        {errorMsg ? (
          <div
            role="alert"
            className="rounded-[var(--radius-md)] border border-[#fecaca] bg-[var(--color-danger-bg)] p-3 text-sm font-medium text-[var(--color-danger-ink)]"
          >
            {errorMsg}
          </div>
        ) : null}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div>
            <Label htmlFor="login-email" required>
              Email Address
            </Label>
            <Input
              id="login-email"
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
            <div className="flex items-center justify-between">
              <Label htmlFor="login-password" required>
                Password
              </Label>
              <Link
                href="/forgot-password"
                className="text-xs font-semibold text-[var(--color-primary)] hover:underline mb-1.5"
              >
                Forgot password?
              </Link>
            </div>
            <Input
              id="login-password"
              type="password"
              autoComplete="current-password"
              aria-invalid={Boolean(errors.password)}
              {...register("password")}
            />
            {errors.password ? (
              <p className="mt-1 text-xs font-medium text-[#b91c1c]">{errors.password.message}</p>
            ) : null}
          </div>

          <Button type="submit" variant="primary" size="lg" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Signing in..." : isAdminLogin ? "Sign In to Admin" : "Sign In"}
          </Button>
        </form>

        {googleEnabled && !isAdminLogin ? (
          <div className="space-y-3 pt-2 border-t border-[var(--color-border)]">
            <Button
              type="button"
              variant="outline"
              size="md"
              className="w-full"
              onClick={() => signIn("google", { callbackUrl })}
            >
              Continue with Google
            </Button>
          </div>
        ) : null}

        {!isAdminLogin ? (
          <p className="text-center text-sm text-[var(--color-ink-muted)] pt-2 border-t border-[var(--color-border)]">
            New to GES 2027?{" "}
            <Link href="/signup" className="font-semibold text-[var(--color-primary)] hover:underline">
              Create an account
            </Link>
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
