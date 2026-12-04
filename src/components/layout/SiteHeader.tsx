"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

interface SiteHeaderProps {
  eventName: string;
  user?: {
    name?: string | null;
    email?: string | null;
    role?: string | null;
  } | null;
}

const NAV_LINKS = [
  { href: "/#about", match: "/about", label: "About" },
  { href: "/#events", match: "/programme", label: "Events" },
  { href: "/#competitions", match: "/#competitions", label: "Competitions" },
  { href: "/#speakers", match: "/speakers", label: "Speakers" },
  { href: "/sponsors", match: "/sponsors", label: "Sponsors" },
  { href: "/conference", match: "/conference", label: "Conference" },
  { href: "/submission", match: "/submission", label: "Submission" },
  { href: "/contact", match: "/contact", label: "Contact" },
];

export function SiteHeader({ eventName, user }: SiteHeaderProps) {
  const pathname = usePathname();
  const [openForPath, setOpenForPath] = React.useState<string | null>(null);
  const mobileOpen = openForPath === pathname;

  const isAdmin =
    user?.role &&
    ["SUPER_ADMIN", "CONTENT_EDITOR", "REGISTRATION_MANAGER", "REVIEWER"].includes(
      user.role
    );

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--color-border)] bg-[var(--color-surface)]/95 backdrop-blur supports-[backdrop-filter]:bg-[var(--color-surface)]/90">
      <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6">
        <div className="flex min-h-[var(--header-height)] items-center justify-between gap-2">
          {/* Logo */}
          <Link
            href="/"
            title={eventName}
            className="flex items-center gap-2.5 text-[var(--color-primary)] font-bold tracking-tight shrink-0 py-1"
          >
            {pathname === "/" ? (
              <span className="flex items-center gap-2">
                <Image
                  src="/assets/legacy/videos/e_cell.png"
                  alt="E-Cell IIT Kharagpur"
                  width={120}
                  height={28}
                  className="h-7 w-auto object-contain invert"
                />
                <span className="hidden sm:inline text-xs font-medium text-[var(--color-ink-muted)]">
                  IIT Kharagpur
                </span>
              </span>
            ) : (
              <>
                <span
                  aria-hidden="true"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-primary)] text-[#fcd34d] font-display text-lg font-extrabold shadow-xs"
                >
                  G
                </span>
                <span className="flex flex-col leading-tight">
                  <span className="font-display text-base sm:text-lg font-bold text-[var(--color-primary)]">
                    GES 2027
                  </span>
                  <span className="hidden sm:inline text-[11px] font-medium text-[var(--color-ink-muted)]">
                    IIT Kharagpur
                  </span>
                </span>
              </>
            )}
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-1">
            <ul className="flex items-center gap-0.5">
              {NAV_LINKS.map((link) => {
                const active =
                  link.match !== "/" &&
                  !link.match.startsWith("/#") &&
                  (pathname === link.match || pathname.startsWith(`${link.match}/`));
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "inline-flex items-center px-2.5 py-2 rounded-[var(--radius-md)] text-xs xl:text-sm font-medium transition-colors whitespace-nowrap",
                        active
                          ? "bg-[var(--color-surface-muted)] text-[var(--color-primary)] font-semibold underline decoration-[var(--color-accent)] decoration-2 underline-offset-4"
                          : "text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-primary)]"
                      )}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="ml-1.5 flex items-center gap-2 pl-2 border-l border-[var(--color-border)]">
              <Link
                href="/register"
                aria-current={pathname.startsWith("/register") ? "page" : undefined}
                className={cn(
                  buttonVariants({ variant: "accent", size: "sm" }),
                  "min-h-[38px] px-3.5 text-xs xl:text-sm whitespace-nowrap"
                )}
              >
                Register Now
              </Link>

              {user ? (
                <div className="flex items-center gap-1.5">
                  <Link
                    href="/account"
                    aria-current={pathname.startsWith("/account") ? "page" : undefined}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" }),
                      "min-h-[38px] px-3 text-xs xl:text-sm whitespace-nowrap"
                    )}
                  >
                    Account
                  </Link>
                  {isAdmin ? (
                    <Link
                      href="/admin"
                      aria-current={pathname.startsWith("/admin") ? "page" : undefined}
                      className="px-2.5 py-2 text-xs font-semibold rounded-[var(--radius-md)] bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-hover)] whitespace-nowrap"
                    >
                      Admin
                    </Link>
                  ) : null}
                </div>
              ) : (
                <Link
                  href="/login"
                  aria-current={pathname === "/login" ? "page" : undefined}
                  className={cn(
                    buttonVariants({ variant: "secondary", size: "sm" }),
                    "min-h-[38px] px-3 text-xs xl:text-sm whitespace-nowrap"
                  )}
                >
                  Login
                </Link>
              )}
            </div>
          </nav>

          {/* Mobile actions */}
          <div className="flex lg:hidden items-center gap-2">
            <Link
              href="/register"
              className={cn(
                buttonVariants({ variant: "accent", size: "sm" }),
                "min-h-[40px] px-3 text-xs whitespace-nowrap"
              )}
            >
              Register
            </Link>
            <button
              type="button"
              onClick={() => setOpenForPath(mobileOpen ? null : pathname)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-primary-nav"
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white text-[var(--color-primary)] hover:bg-[var(--color-surface-muted)] cursor-pointer"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Nav Panel */}
        {mobileOpen ? (
          <nav
            id="mobile-primary-nav"
            aria-label="Mobile navigation"
            className="lg:hidden border-t border-[var(--color-border)] py-3 pb-4"
          >
            <ul className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setOpenForPath(null)}
                    className="flex min-h-[44px] items-center px-3 rounded-[var(--radius-md)] text-base font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li className="pt-2 mt-1 border-t border-[var(--color-border)] flex flex-wrap gap-2">
                {user ? (
                  <>
                    <Link
                      href="/account"
                      onClick={() => setOpenForPath(null)}
                      className={cn(
                        buttonVariants({ variant: "outline", size: "md" }),
                        "flex-1"
                      )}
                    >
                      My Account
                    </Link>
                    {isAdmin ? (
                      <Link
                        href="/admin"
                        onClick={() => setOpenForPath(null)}
                        className={cn(
                          buttonVariants({ variant: "primary", size: "md" }),
                          "flex-1"
                        )}
                      >
                        Admin Console
                      </Link>
                    ) : null}
                  </>
                ) : (
                  <Link
                    href="/login"
                    onClick={() => setOpenForPath(null)}
                    className={cn(
                      buttonVariants({ variant: "secondary", size: "md" }),
                      "w-full"
                    )}
                  >
                    Login / Sign Up
                  </Link>
                )}
              </li>
            </ul>
          </nav>
        ) : null}
      </div>
    </header>
  );
}
