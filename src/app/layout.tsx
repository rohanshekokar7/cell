import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { auth } from "@/lib/auth";
import { getEventConfig, getImportantDates } from "@/lib/event-config";
import { DeadlineBar } from "@/components/layout/DeadlineBar";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { AnalyticsTracker } from "@/components/analytics/AnalyticsTracker";

const headingFont = localFont({
  src: "./fonts/fraunces-latin.woff2",
  weight: "600 700",
  variable: "--font-heading",
  display: "swap",
});

const bodyFont = localFont({
  src: "./fonts/plus-jakarta-sans-latin.woff2",
  weight: "400 700",
  variable: "--font-body",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const event = await getEventConfig();
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: `${event.gesName} & ${event.conferenceName}`,
      template: `%s | GES 2027`,
    },
    description: event.tagline,
    openGraph: {
      type: "website",
      title: `${event.gesName} & ${event.conferenceName}`,
      description: event.tagline,
      siteName: event.gesName,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [event, dates, session] = await Promise.all([
    getEventConfig(),
    getImportantDates(),
    auth(),
  ]);

  return (
    <html lang="en" className={`${headingFont.variable} ${bodyFont.variable}`}>
      <body className="min-h-screen flex flex-col antialiased">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <DeadlineBar dates={dates} timezone={event.timezone} />
        <SiteHeader eventName={event.gesName} user={session?.user ?? null} />
        <AnalyticsTracker />
        <main id="main-content" tabIndex={-1} className="flex-1">
          {children}
        </main>
        <SiteFooter event={event} />
      </body>
    </html>
  );
}
