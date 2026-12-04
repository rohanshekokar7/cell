import { ImportantDateKind } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export interface SocialLinks {
  linkedin?: string;
  x?: string;
  youtube?: string;
  instagram?: string;
  website?: string;
}

export interface ConferenceFactBlock {
  dates: string;
  startTime: string;
  venue: string;
  organisers: string;
  websiteUrl: string;
}

export interface KeyFactCounter {
  label: string;
  value: string;
}

export interface BenefitItem {
  icon: string;
  title: string;
  description: string;
}

export interface PartnerLogo {
  name: string;
  logoUrl: string;
  tier: string;
}

export interface EventConfigData {
  id: string;
  slug: string;
  gesName: string;
  conferenceName: string;
  tagline: string;
  gesDatesText: string;
  conferenceDatesText: string;
  venue: string;
  cityCountry: string;
  timezone: string;
  brochureUrl: string;
  earlyBirdDeadline: Date | null;
  gesPaymentEnabled: boolean;
  accommodationEnabled: boolean;
  maxAbstractWords: number;
  maxFileSizeMb: number;
  defaultCurrency: string;
  supportedCurrencies: string[];
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  socialLinks: SocialLinks;
  aboutGesTitle: string;
  aboutGesText: string;
  aboutGesImage: string;
  aboutConfTitle: string;
  aboutConfText: string;
  aboutConfImage: string;
  conferenceFactBlock: ConferenceFactBlock;
  conferenceScopeText: string;
  conferenceCounters: KeyFactCounter[];
  whoShouldAttendImage: string;
  whoShouldAttendItems: string[];
  benefits: BenefitItem[];
  partnerLogos: PartnerLogo[];
  footerAbout: string;
  dataRetentionNote: string;
}

export const FALLBACK_EVENT_CONFIG: EventConfigData = {
  id: "fallback",
  slug: "default",
  gesName: "Global Entrepreneurship Summit 2027",
  conferenceName: "GES 2027 Research Conference",
  tagline: "ODYSSEY OF OPULENCE",
  gesDatesText: "30TH JANUARY TO 1ST FEBRUARY 2027",
  conferenceDatesText: "30TH JANUARY TO 1ST FEBRUARY 2027",
  venue: "IIT Kharagpur",
  cityCountry: "Kharagpur, India",
  timezone: "Asia/Kolkata",
  brochureUrl: "/api/brochure",
  earlyBirdDeadline: null,
  gesPaymentEnabled: false,
  accommodationEnabled: false,
  maxAbstractWords: 300,
  maxFileSizeMb: 10,
  defaultCurrency: "INR",
  supportedCurrencies: ["INR", "USD"],
  contactEmail: "satakshi@ecell-iitkgp.in",
  contactPhone: "+91 91133 76876",
  contactAddress: "Entrepreneurship Cell, IIT Kharagpur, West Bengal, India",
  socialLinks: {
    linkedin: "https://www.linkedin.com/company/entrepreneurship-cell-iit-kharagpur/",
    instagram: "https://www.instagram.com/ecell_iitkgp/",
    website: "https://www.ecell-iitkgp.in",
    x: "https://www.facebook.com/ecell.iitkgp",
  },
  aboutGesTitle: "About GES?",
  aboutGesText:
    "The Global Entrepreneurship Summit (GES) is IIT Kharagpur's annual international corporate summit, organized by the Entrepreneurship Cell. Since its inception in 2007, GES has become India's largest student-run entrepreneurial summit, attracting visionaries from across industries.",
  aboutGesImage: "/assets/legacy/assets/about1-XcE6sFxG.jpg",
  aboutConfTitle: "GES 2027 Research Conference",
  aboutConfText:
    "GES brings together academicians, innovative entrepreneurs, industry leaders, venture capitalists, and ambitious students. It's a space for sharing ideas, showcasing entrepreneurial journeys, and building connections that inspire growth.",
  aboutConfImage: "/assets/legacy/assets/about5-DxPTuv0v.JPG",
  conferenceFactBlock: {
    dates: "30TH JANUARY TO 1ST FEBRUARY 2027",
    startTime: "09:00 IST [TBD]",
    venue: "IIT Kharagpur",
    organisers: "Entrepreneurship Cell, IIT Kharagpur",
    websiteUrl: "/conference",
  },
  conferenceScopeText:
    "We invite original research abstracts, full papers, teaching case studies, and translational pitch decks across entrepreneurship, innovation policy, venture finance, and sustainable enterprise. Selected works will be considered for companion conference proceedings [TBD].",
  conferenceCounters: [
    { label: "SPEAKERS", value: "60+" },
    { label: "PARTICIPANTS", value: "2700+" },
    { label: "STARTUPS", value: "300+" },
    { label: "MILLION AT STAKE", value: "18M+" },
    { label: "EMPRESARIO", value: "1.2CR+" },
  ],
  whoShouldAttendImage: "/images/placeholders/who-should-attend.svg",
  whoShouldAttendItems: [
    "Founders, startup operators, and venture builders seeking peer exchange and investor dialogue",
    "Academic researchers, doctoral scholars, and policy analysts submitting original studies",
    "Angel investors, venture capital partners, and corporate innovation leaders",
    "Incubator, accelerator, and university entrepreneurship centre directors",
    "Public-sector policymakers and ecosystem enablers shaping regional enterprise policy",
    "Students and aspiring entrepreneurs exploring research-backed venture creation",
  ],
  benefits: [
    {
      icon: "Mic2",
      title: "Plenary Keynotes & Panels",
      description:
        "Hear directly from practitioner and academic leaders in curated plenary sessions and moderated debates.",
    },
    {
      icon: "BookOpen",
      title: "Research & Case Presentation",
      description:
        "Present abstracts, full papers, and case studies to an international cohort of scholars and reviewers.",
    },
    {
      icon: "Compass",
      title: "Hands-On Workshops",
      description:
        "Join small-group, capacity-capped workshops on venture design, policy impact, and research methodology.",
    },
    {
      icon: "Users",
      title: "Cross-Sector Networking",
      description:
        "Connect across founders, researchers, investors, and ecosystem institutions in structured networking blocks.",
    },
    {
      icon: "Award",
      title: "Proceedings & Recognition",
      description:
        "Gain visibility through conference proceedings, track recognition awards, and editorial feedback [TBD].",
    },
    {
      icon: "Globe",
      title: "Global Ecosystem Perspectives",
      description:
        "Compare regional entrepreneurship playbooks and cross-border innovation policy insights.",
    },
  ],
  partnerLogos: [
    { name: "Organisation Name Alpha", logoUrl: "/images/placeholders/partner-1.svg", tier: "Host Partner" },
    { name: "Organisation Name Beta", logoUrl: "/images/placeholders/partner-2.svg", tier: "Academic Partner" },
    { name: "Organisation Name Gamma", logoUrl: "/images/placeholders/partner-3.svg", tier: "Ecosystem Partner" },
    { name: "Organisation Name Delta", logoUrl: "/images/placeholders/partner-4.svg", tier: "Knowledge Partner" },
  ],
  footerAbout:
    "Global Entrepreneurship Summit 2027 (GES 2027) and the GES 2027 Research Conference connect entrepreneurial practice with rigorous scholarship. Placeholder configuration editable in Admin.",
  dataRetentionNote:
    "We collect only the registration, submission, and account data required to administer GES 2027 and the Research Conference. You may request export or deletion of your personal data at any time via the Secretariat.",
};

export async function getEventConfig(): Promise<EventConfigData> {
  try {
    const row = await prisma.event.findUnique({ where: { slug: "default" } });
    if (!row) return FALLBACK_EVENT_CONFIG;
    return {
      ...row,
      socialLinks: (row.socialLinks as unknown as SocialLinks) ?? FALLBACK_EVENT_CONFIG.socialLinks,
      conferenceFactBlock:
        (row.conferenceFactBlock as unknown as ConferenceFactBlock) ??
        FALLBACK_EVENT_CONFIG.conferenceFactBlock,
      conferenceCounters:
        (row.conferenceCounters as unknown as KeyFactCounter[]) ??
        FALLBACK_EVENT_CONFIG.conferenceCounters,
      whoShouldAttendItems:
        (row.whoShouldAttendItems as unknown as string[]) ??
        FALLBACK_EVENT_CONFIG.whoShouldAttendItems,
      benefits: (row.benefits as unknown as BenefitItem[]) ?? FALLBACK_EVENT_CONFIG.benefits,
      partnerLogos:
        (row.partnerLogos as unknown as PartnerLogo[]) ?? FALLBACK_EVENT_CONFIG.partnerLogos,
    };
  } catch {
    return FALLBACK_EVENT_CONFIG;
  }
}

export type MilestoneStatus = "Upcoming" | "Open" | "Closed";

export interface ImportantDateItem {
  id: string;
  slug: string;
  label: string;
  description: string | null;
  date: Date | null;
  displayDate: string;
  targetRoute: string;
  kind: ImportantDateKind;
  showInDeadlineBar: boolean;
  showOnTimeline: boolean;
  sortOrder: number;
  status: MilestoneStatus;
}

export function computeMilestoneStatus(
  item: { date: Date | null; kind: ImportantDateKind },
  allDates: Array<{ date: Date | null; kind: ImportantDateKind }>,
  now: Date = new Date()
): MilestoneStatus {
  const cfpOpen = allDates.find((d) => d.kind === ImportantDateKind.CFP_OPEN);
  const cfpStarted = !cfpOpen?.date || now >= cfpOpen.date;

  if (item.kind === ImportantDateKind.CFP_OPEN) {
    if (!item.date) return "Open";
    return now >= item.date ? "Open" : "Upcoming";
  }

  if (!item.date) {
    if (
      item.kind === ImportantDateKind.ABSTRACT_DEADLINE ||
      item.kind === ImportantDateKind.FULL_PAPER_DEADLINE
    ) {
      return cfpStarted ? "Open" : "Upcoming";
    }
    return "Upcoming";
  }

  if (now > item.date) {
    return "Closed";
  }

  if (
    item.kind === ImportantDateKind.ABSTRACT_DEADLINE ||
    item.kind === ImportantDateKind.FULL_PAPER_DEADLINE ||
    item.kind === ImportantDateKind.EARLY_BIRD_DEADLINE ||
    item.kind === ImportantDateKind.REGISTRATION_DEADLINE
  ) {
    return cfpStarted ? "Open" : "Upcoming";
  }

  return "Upcoming";
}

export function areSubmissionsOpen(
  dates: Array<{ date: Date | null; kind: ImportantDateKind; displayDate?: string; targetRoute?: string; label?: string }>,
  now: Date = new Date()
): { open: boolean; nextRelevant?: { label: string; displayDate: string; targetRoute: string } } {
  const cfpOpen = dates.find((d) => d.kind === ImportantDateKind.CFP_OPEN);
  if (cfpOpen?.date && now < cfpOpen.date) {
    return {
      open: false,
      nextRelevant: {
        label: cfpOpen.label ?? "Call for papers opens",
        displayDate: cfpOpen.displayDate ?? "[TBD]",
        targetRoute: cfpOpen.targetRoute ?? "/submission",
      },
    };
  }

  const abstractDeadline = dates.find((d) => d.kind === ImportantDateKind.ABSTRACT_DEADLINE);
  const fullPaperDeadline = dates.find((d) => d.kind === ImportantDateKind.FULL_PAPER_DEADLINE);

  // If neither deadline has a concrete past date, submissions remain open (handles [TBD] dates)
  const abstractClosed = abstractDeadline?.date ? now > abstractDeadline.date : false;
  const fullPaperClosed = fullPaperDeadline?.date
    ? now > fullPaperDeadline.date
    : abstractClosed;

  if (abstractClosed && fullPaperClosed) {
    const nextUpcoming = dates.find(
      (d) =>
        (d.date && d.date > now) ||
        (!d.date &&
          (d.kind === ImportantDateKind.REGISTRATION_DEADLINE ||
            d.kind === ImportantDateKind.CONFERENCE_DATES))
    );
    return {
      open: false,
      nextRelevant: nextUpcoming
        ? {
            label: nextUpcoming.label ?? "Next milestone",
            displayDate: nextUpcoming.displayDate ?? "[TBD]",
            targetRoute: nextUpcoming.targetRoute ?? "/register/conference",
          }
        : undefined,
    };
  }

  return { open: true };
}

export async function getImportantDates(): Promise<ImportantDateItem[]> {
  try {
    const rows = await prisma.importantDate.findMany({
      orderBy: { sortOrder: "asc" },
    });
    const now = new Date();
    return rows.map((row) => ({
      ...row,
      status: computeMilestoneStatus(row, rows, now),
    }));
  } catch {
    return [];
  }
}
