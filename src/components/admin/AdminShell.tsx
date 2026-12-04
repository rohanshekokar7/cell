"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Calendar,
  FileText,
  Image as ImageIcon,
  LayoutDashboard,
  Layers,
  Mic2,
  Settings,
  Users,
  ClipboardList,
  IndianRupee,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ADMIN_LINKS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/content", label: "Event & Hero", icon: Settings },
  { href: "/admin/dates", label: "Key Dates", icon: Calendar },
  { href: "/admin/speakers", label: "Speakers", icon: Mic2 },
  { href: "/admin/topics", label: "Topics", icon: Layers },
  { href: "/admin/sessions", label: "Sessions", icon: Users },
  { href: "/admin/gallery", label: "Gallery", icon: ImageIcon },
  { href: "/admin/policies", label: "Policies", icon: FileText },
  { href: "/admin/submissions", label: "Submissions", icon: ClipboardList },
  { href: "/admin/registrations", label: "Registrations", icon: Users },
  { href: "/admin/fees", label: "Fees & Add-ons", icon: IndianRupee },
  { href: "/admin/emails", label: "Email Templates", icon: Mail },
  { href: "/admin/privacy", label: "Privacy Tools", icon: ShieldCheck },
];

export function AdminShell({
  actorEmail,
  actorRole,
  children,
}: {
  actorEmail?: string;
  actorRole?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  return (
    <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6 py-8">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white px-5 py-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-accent-text)]">
            GES 2027 Admin Console
          </p>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[var(--color-primary)]">
            Content &amp; Operations
          </h1>
        </div>
        {actorEmail ? (
          <div className="text-xs text-[var(--color-ink-muted)]">
            Signed in as <strong className="text-[var(--color-ink)]">{actorEmail}</strong>{" "}
            <span className="ml-1 rounded bg-[var(--color-surface-muted)] px-2 py-0.5 font-semibold text-[var(--color-primary)]">
              {actorRole}
            </span>
          </div>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <aside className="lg:col-span-3">
          <nav
            aria-label="Admin sections"
            className="flex lg:flex-col gap-1 overflow-x-auto rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-2"
          >
            {ADMIN_LINKS.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex items-center gap-2.5 rounded-[var(--radius-md)] px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-colors min-h-[40px]",
                    active
                      ? "bg-[var(--color-primary)] text-white font-semibold"
                      : "text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)]"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <div className="lg:col-span-9 min-w-0">{children}</div>
      </div>
    </div>
  );
}
