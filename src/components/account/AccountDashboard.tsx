"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { Download, LogOut } from "lucide-react";
import { COUNTRIES, HONORIFIC_TITLES } from "@/lib/countries";
import { formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/input";

interface SubmissionItem {
  id: string;
  submissionCode: string;
  title: string;
  type: string;
  status: string;
  adminComment: string | null;
  submittedAt: string;
  topic: { trackCode: string; title: string };
  files: Array<{ id: string; fileName: string; fileUrl: string }>;
}

interface RegistrationItem {
  id: string;
  registrationCode: string;
  eventType: string;
  status: string;
  totalAmount: number;
  currency: string;
  participantCount: number;
  feeCategoryName: string | null;
  createdAt: string;
}

interface UserProfile {
  name: string;
  email: string;
  title: string | null;
  phone: string | null;
  organisation: string | null;
  designation: string | null;
  city: string | null;
  country: string | null;
}

const STATUS_TONE: Record<string, "info" | "warning" | "success" | "danger" | "neutral"> = {
  SUBMITTED: "info",
  UNDER_REVIEW: "warning",
  ACCEPTED: "success",
  REVISION_REQUESTED: "warning",
  REJECTED: "danger",
  WITHDRAWN: "neutral",
  PENDING: "warning",
  CONFIRMED: "success",
  CANCELLED: "neutral",
  FAILED: "danger",
};

export function AccountDashboard({
  user,
  submissions,
  registrations,
  submissionsOpen,
}: {
  user: UserProfile;
  submissions: SubmissionItem[];
  registrations: RegistrationItem[];
  submissionsOpen: boolean;
}) {
  const router = useRouter();
  const [profile, setProfile] = React.useState({
    name: user.name,
    title: user.title || "",
    phone: user.phone || "",
    organisation: user.organisation || "",
    designation: user.designation || "",
    city: user.city || "",
    country: user.country || "India",
  });
  const [msg, setMsg] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);

  const handleWithdraw = async (id: string) => {
    const res = await fetch(`/api/submissions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "withdraw" }),
    });
    if (res.ok) {
      setMsg("Submission withdrawn.");
      router.refresh();
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    const res = await fetch("/api/account/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    });
    setSaving(false);
    if (res.ok) {
      setMsg("Profile updated.");
      router.refresh();
    } else {
      setMsg("Failed to save profile.");
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-border)] pb-6">
        <div>
          <Badge tone="accent" className="mb-2">
            Participant Portal
          </Badge>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--color-primary)]">
            Welcome, {user.name}
          </h1>
          <p className="text-sm text-[var(--color-ink-muted)]">{user.email}</p>
        </div>
        <Button
          variant="outline"
          size="md"
          onClick={() => signOut({ callbackUrl: "/" })}
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sign Out
        </Button>
      </div>

      {msg ? (
        <p
          role="status"
          className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-4 py-3 text-sm font-medium text-[var(--color-primary)]"
        >
          {msg}
        </p>
      ) : null}

      {/* My Submissions */}
      <section aria-labelledby="my-submissions-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="my-submissions-heading" className="font-display text-2xl font-bold text-[var(--color-primary)]">
            My Submissions
          </h2>
          {submissionsOpen ? (
            <Link href="/submission" className={buttonVariants({ variant: "primary", size: "sm" })}>
              Submit New Paper
            </Link>
          ) : null}
        </div>

        {submissions.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-sm text-[var(--color-ink-muted)]">
              You have not submitted any papers or abstracts yet.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {submissions.map((sub) => (
              <Card key={sub.id}>
                <CardHeader className="flex flex-wrap items-start justify-between gap-3 pb-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-mono text-xs font-bold text-[var(--color-primary)]">
                        {sub.submissionCode}
                      </span>
                      <Badge tone={STATUS_TONE[sub.status] ?? "neutral"}>
                        {sub.status.replace(/_/g, " ")}
                      </Badge>
                      <Badge tone="neutral">{sub.type.replace(/_/g, " ")}</Badge>
                    </div>
                    <h3 className="font-display text-xl font-bold text-[var(--color-primary)]">
                      {sub.title}
                    </h3>
                    <p className="text-xs text-[var(--color-ink-muted)] mt-1">
                      {sub.topic.trackCode}: {sub.topic.title}
                    </p>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {sub.adminComment ? (
                    <div className="rounded-[var(--radius-md)] bg-[var(--color-surface-muted)] p-3 text-sm">
                      <p className="text-xs font-bold uppercase text-[var(--color-ink-muted)]">
                        Editorial Comment
                      </p>
                      <p className="mt-1 text-[var(--color-ink)]">{sub.adminComment}</p>
                    </div>
                  ) : null}

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    {sub.files[0] ? (
                      <a
                        href={sub.files[0].fileUrl}
                        className={buttonVariants({ variant: "secondary", size: "sm" })}
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        {sub.files[0].fileName}
                      </a>
                    ) : null}

                    {submissionsOpen && sub.status !== "WITHDRAWN" ? (
                      <>
                        <Link
                          href={`/submission?edit=${sub.id}`}
                          className={buttonVariants({ variant: "outline", size: "sm" })}
                        >
                          Edit Submission
                        </Link>
                        <Button
                          type="button"
                          variant="danger"
                          size="sm"
                          onClick={() => handleWithdraw(sub.id)}
                        >
                          Withdraw
                        </Button>
                      </>
                    ) : null}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* My Registrations */}
      <section aria-labelledby="my-registrations-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="my-registrations-heading" className="font-display text-2xl font-bold text-[var(--color-primary)]">
            My Registrations
          </h2>
          <Link href="/register" className={buttonVariants({ variant: "accent", size: "sm" })}>
            Register for an Event
          </Link>
        </div>

        {registrations.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-sm text-[var(--color-ink-muted)]">
              No GES or Research Conference registrations linked to your email yet.
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {registrations.map((reg) => (
              <Card key={reg.id}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[var(--color-primary)]">
                      {reg.registrationCode}
                    </span>
                    <Badge tone={STATUS_TONE[reg.status] ?? "neutral"}>
                      {reg.status}
                    </Badge>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[var(--color-primary)] mt-1">
                    {reg.eventType === "GES"
                      ? "GES 2027 Summit"
                      : "GES 2027 Research Conference"}
                  </h3>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  {reg.feeCategoryName ? (
                    <p className="text-[var(--color-ink-muted)]">
                      Tier: {reg.feeCategoryName} × {reg.participantCount}
                    </p>
                  ) : null}
                  <p className="font-semibold text-[var(--color-ink)]">
                    Amount:{" "}
                    {reg.totalAmount === 0
                      ? "Free"
                      : formatCurrency(reg.totalAmount, reg.currency)}
                  </p>
                  {reg.eventType === "CONFERENCE" ? (
                    <Link
                      href={`/register/conference/checkout/${reg.id}`}
                      className={buttonVariants({
                        variant: reg.status === "PENDING" ? "accent" : "outline",
                        size: "sm",
                      })}
                    >
                      {reg.status === "PENDING" ? "Complete Payment" : "View Receipt"}
                    </Link>
                  ) : null}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Profile */}
      <section aria-labelledby="profile-heading">
        <Card>
          <CardHeader>
            <h2 id="profile-heading" className="font-display text-2xl font-bold text-[var(--color-primary)]">
              Profile
            </h2>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="prof-title">Title</Label>
                <Select
                  id="prof-title"
                  value={profile.title}
                  onChange={(e) => setProfile({ ...profile, title: e.target.value })}
                >
                  <option value="">Select</option>
                  {HONORIFIC_TITLES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="prof-name" required>
                  Full Name
                </Label>
                <Input
                  id="prof-name"
                  required
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="prof-phone">Phone</Label>
                <Input
                  id="prof-phone"
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="prof-org">Organisation / Institution</Label>
                <Input
                  id="prof-org"
                  value={profile.organisation}
                  onChange={(e) => setProfile({ ...profile, organisation: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="prof-desig">Designation</Label>
                <Input
                  id="prof-desig"
                  value={profile.designation}
                  onChange={(e) => setProfile({ ...profile, designation: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="prof-city">City</Label>
                <Input
                  id="prof-city"
                  value={profile.city}
                  onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="prof-country">Country</Label>
                <Select
                  id="prof-country"
                  value={profile.country}
                  onChange={(e) => setProfile({ ...profile, country: e.target.value })}
                >
                  {COUNTRIES.map((c) => (
                    <option key={c.code} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="sm:col-span-2">
                <Button type="submit" variant="primary" disabled={saving}>
                  {saving ? "Saving..." : "Save Profile"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
