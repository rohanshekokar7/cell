import Link from "next/link";
import { Mail, MapPin, Phone, ExternalLink } from "lucide-react";
import { EventConfigData } from "@/lib/event-config";

interface SiteFooterProps {
  event: EventConfigData;
}

export function SiteFooter({ event }: SiteFooterProps) {
  const socials = [
    { label: "Facebook", href: event.socialLinks.x || "https://www.facebook.com/ecell.iitkgp" },
    { label: "Instagram", href: event.socialLinks.instagram },
    { label: "LinkedIn", href: event.socialLinks.linkedin },
  ].filter((s) => Boolean(s.href));

  return (
    <footer className="bg-[var(--color-primary)] text-white border-t border-white/10 mt-auto">
      <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6 py-12 sm:py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Lead & Identity */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-[#e59a2b] text-[#0f172a] font-display text-lg font-extrabold">
                G
              </span>
              <div>
                <p className="font-display text-lg font-bold leading-tight">
                  {event.gesName}
                </p>
                <p className="text-xs text-slate-300">Join us to inspire innovation</p>
              </div>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">{event.footerAbout}</p>
          </div>

          {/* Quick Links (matching 2026 footer + PRD routes) */}
          <div>
            <h2 className="font-sans text-sm font-bold uppercase tracking-wider text-[#fcd34d] mb-3">
              Summit Links
            </h2>
            <ul className="space-y-2 text-sm text-slate-200">
              <li><Link href="/" className="hover:text-[#fcd34d] hover:underline underline-offset-4">Home</Link></li>
              <li><Link href="/#about" className="hover:text-[#fcd34d] hover:underline underline-offset-4">About</Link></li>
              <li><Link href="/#competitions" className="hover:text-[#fcd34d] hover:underline underline-offset-4">Competitions</Link></li>
              <li><Link href="/sponsors" className="hover:text-[#fcd34d] hover:underline underline-offset-4">Sponsors</Link></li>
              <li><Link href="/#events" className="hover:text-[#fcd34d] hover:underline underline-offset-4">Events</Link></li>
              <li><Link href="/#speakers" className="hover:text-[#fcd34d] hover:underline underline-offset-4">Speakers</Link></li>
              <li><Link href="/contact" className="hover:text-[#fcd34d] hover:underline underline-offset-4">Contact</Link></li>
              <li><Link href="/register" className="hover:text-[#fcd34d] hover:underline underline-offset-4">Register</Link></li>
            </ul>
          </div>

          {/* Research Conference & Policies */}
          <div>
            <h2 className="font-sans text-sm font-bold uppercase tracking-wider text-[#fcd34d] mb-3">
              Conference &amp; Policies
            </h2>
            <ul className="space-y-2 text-sm text-slate-200">
              <li><Link href="/conference" className="hover:text-[#fcd34d] hover:underline underline-offset-4">Research Conference</Link></li>
              <li><Link href="/submission" className="hover:text-[#fcd34d] hover:underline underline-offset-4">Paper Submission</Link></li>
              <li><Link href="/policies/guidelines" className="hover:text-[#fcd34d] hover:underline underline-offset-4">Author Guidelines</Link></li>
              <li><Link href="/policies/terms" className="hover:text-[#fcd34d] hover:underline underline-offset-4">Terms &amp; Conditions</Link></li>
              <li><Link href="/policies/privacy" className="hover:text-[#fcd34d] hover:underline underline-offset-4">Privacy Policy</Link></li>
              <li><Link href="/policies/code-of-conduct" className="hover:text-[#fcd34d] hover:underline underline-offset-4">Code of Conduct</Link></li>
              <li><Link href="/admin/login" className="hover:text-[#fcd34d] hover:underline underline-offset-4">Admin Portal</Link></li>
            </ul>
          </div>

          {/* Contact & Social */}
          <div className="space-y-3">
            <h2 className="font-sans text-sm font-bold uppercase tracking-wider text-[#fcd34d]">
              Contact &amp; Connect
            </h2>
            <ul className="space-y-2.5 text-sm text-slate-200">
              <li className="flex items-start gap-2">
                <Mail className="h-4 w-4 mt-0.5 shrink-0 text-[#fcd34d]" aria-hidden="true" />
                <a href={`mailto:${event.contactEmail}`} className="hover:text-[#fcd34d] break-all">
                  {event.contactEmail}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <Phone className="h-4 w-4 mt-0.5 shrink-0 text-[#fcd34d]" aria-hidden="true" />
                <span>{event.contactPhone}</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-[#fcd34d]" aria-hidden="true" />
                <span>{event.contactAddress}</span>
              </li>
            </ul>

            {socials.length > 0 ? (
              <div className="pt-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                  CONNECT WITH
                </p>
                <div className="flex flex-wrap gap-2">
                  {socials.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-white/20 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-white/10"
                    >
                      {social.label}
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-300">
          <p>© 2027 GES Entrepreneurship Cell</p>
          <p className="max-w-xl">{event.dataRetentionNote}</p>
        </div>
      </div>
    </footer>
  );
}
