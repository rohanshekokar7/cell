import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Admin Login",
  description: "Secretariat and Reviewer login for GES 2027.",
};

export default function AdminLoginPage() {
  return (
    <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6 py-12 sm:py-16">
      <Suspense fallback={null}>
        <LoginForm googleEnabled={false} isAdminLogin />
      </Suspense>
    </div>
  );
}
