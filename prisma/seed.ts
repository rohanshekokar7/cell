import {
  ImportantDateKind,
  PrismaClient,
  Role,
  SessionKind,
  SpeakerTag,
} from "@prisma/client";
import bcrypt from "bcryptjs";
import { FALLBACK_EVENT_CONFIG } from "../src/lib/event-config";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding GES 2027 & Companion Research Conference database...");

  // 1. Default Event Config
  await prisma.event.upsert({
    where: { slug: "default" },
    update: {
      gesName: FALLBACK_EVENT_CONFIG.gesName,
      conferenceName: FALLBACK_EVENT_CONFIG.conferenceName,
      tagline: FALLBACK_EVENT_CONFIG.tagline,
      gesDatesText: FALLBACK_EVENT_CONFIG.gesDatesText,
      conferenceDatesText: FALLBACK_EVENT_CONFIG.conferenceDatesText,
      venue: FALLBACK_EVENT_CONFIG.venue,
      cityCountry: FALLBACK_EVENT_CONFIG.cityCountry,
      contactEmail: FALLBACK_EVENT_CONFIG.contactEmail,
      contactPhone: FALLBACK_EVENT_CONFIG.contactPhone,
      contactAddress: FALLBACK_EVENT_CONFIG.contactAddress,
      socialLinks: FALLBACK_EVENT_CONFIG.socialLinks as object,
      aboutGesTitle: FALLBACK_EVENT_CONFIG.aboutGesTitle,
      aboutGesText: FALLBACK_EVENT_CONFIG.aboutGesText,
      aboutGesImage: FALLBACK_EVENT_CONFIG.aboutGesImage,
      aboutConfImage: FALLBACK_EVENT_CONFIG.aboutConfImage,
      conferenceFactBlock: FALLBACK_EVENT_CONFIG.conferenceFactBlock as object,
      conferenceCounters: FALLBACK_EVENT_CONFIG.conferenceCounters as object[],
    },
    create: {
      slug: "default",
      gesName: FALLBACK_EVENT_CONFIG.gesName,
      conferenceName: FALLBACK_EVENT_CONFIG.conferenceName,
      tagline: FALLBACK_EVENT_CONFIG.tagline,
      gesDatesText: FALLBACK_EVENT_CONFIG.gesDatesText,
      conferenceDatesText: FALLBACK_EVENT_CONFIG.conferenceDatesText,
      venue: FALLBACK_EVENT_CONFIG.venue,
      cityCountry: FALLBACK_EVENT_CONFIG.cityCountry,
      timezone: FALLBACK_EVENT_CONFIG.timezone,
      brochureUrl: FALLBACK_EVENT_CONFIG.brochureUrl,
      earlyBirdDeadline: FALLBACK_EVENT_CONFIG.earlyBirdDeadline,
      gesPaymentEnabled: false,
      accommodationEnabled: false,
      maxAbstractWords: 300,
      maxFileSizeMb: 10,
      defaultCurrency: "INR",
      supportedCurrencies: ["INR", "USD"],
      contactEmail: FALLBACK_EVENT_CONFIG.contactEmail,
      contactPhone: FALLBACK_EVENT_CONFIG.contactPhone,
      contactAddress: FALLBACK_EVENT_CONFIG.contactAddress,
      socialLinks: FALLBACK_EVENT_CONFIG.socialLinks as object,
      aboutGesTitle: FALLBACK_EVENT_CONFIG.aboutGesTitle,
      aboutGesText: FALLBACK_EVENT_CONFIG.aboutGesText,
      aboutGesImage: FALLBACK_EVENT_CONFIG.aboutGesImage,
      aboutConfTitle: FALLBACK_EVENT_CONFIG.aboutConfTitle,
      aboutConfText: FALLBACK_EVENT_CONFIG.aboutConfText,
      aboutConfImage: FALLBACK_EVENT_CONFIG.aboutConfImage,
      conferenceFactBlock: FALLBACK_EVENT_CONFIG.conferenceFactBlock as object,
      conferenceScopeText: FALLBACK_EVENT_CONFIG.conferenceScopeText,
      conferenceCounters: FALLBACK_EVENT_CONFIG.conferenceCounters as object[],
      whoShouldAttendImage: FALLBACK_EVENT_CONFIG.whoShouldAttendImage,
      whoShouldAttendItems: FALLBACK_EVENT_CONFIG.whoShouldAttendItems,
      benefits: FALLBACK_EVENT_CONFIG.benefits as object[],
      partnerLogos: FALLBACK_EVENT_CONFIG.partnerLogos as object[],
      footerAbout: FALLBACK_EVENT_CONFIG.footerAbout,
      dataRetentionNote: FALLBACK_EVENT_CONFIG.dataRetentionNote,
    },
  });

  // 2. Important Dates (all placeholder "[TBD]", editable in Admin)
  const importantDates = [
    {
      slug: "call-for-papers-opens",
      label: "Call for papers opens",
      description: "Submission portal opens for research abstracts, full papers, case studies, and pitch decks.",
      date: null,
      displayDate: "[TBD]",
      targetRoute: "/submission",
      kind: ImportantDateKind.CFP_OPEN,
      showInDeadlineBar: true,
      showOnTimeline: true,
      sortOrder: 1,
    },
    {
      slug: "abstract-submission-deadline",
      label: "Abstract submission deadline",
      description: "Final date for submitting structured abstracts for editorial track review.",
      date: null,
      displayDate: "[TBD]",
      targetRoute: "/submission",
      kind: ImportantDateKind.ABSTRACT_DEADLINE,
      showInDeadlineBar: true,
      showOnTimeline: true,
      sortOrder: 2,
    },
    {
      slug: "notification-of-abstract-acceptance",
      label: "Notification of abstract acceptance",
      description: "Authors receive editorial status notifications via email and My Account.",
      date: null,
      displayDate: "[TBD]",
      targetRoute: "/submission",
      kind: ImportantDateKind.ACCEPTANCE_NOTIFICATION,
      showInDeadlineBar: false,
      showOnTimeline: true,
      sortOrder: 3,
    },
    {
      slug: "early-bird-registration-deadline",
      label: "Early bird registration deadline",
      description: "Discounted early-bird registration rates apply automatically until this deadline.",
      date: null,
      displayDate: "[TBD]",
      targetRoute: "/register/conference",
      kind: ImportantDateKind.EARLY_BIRD_DEADLINE,
      showInDeadlineBar: true,
      showOnTimeline: true,
      sortOrder: 4,
    },
    {
      slug: "full-paper-final-submission-deadline",
      label: "Full paper / final submission deadline",
      description: "Deadline to upload final camera-ready papers, case studies, or pitch decks.",
      date: null,
      displayDate: "[TBD]",
      targetRoute: "/submission",
      kind: ImportantDateKind.FULL_PAPER_DEADLINE,
      showInDeadlineBar: false,
      showOnTimeline: true,
      sortOrder: 5,
    },
    {
      slug: "final-registration-deadline",
      label: "Final registration deadline",
      description: "Closing date for conference delegate and presenter registrations.",
      date: null,
      displayDate: "[TBD]",
      targetRoute: "/register",
      kind: ImportantDateKind.REGISTRATION_DEADLINE,
      showInDeadlineBar: false,
      showOnTimeline: true,
      sortOrder: 6,
    },
    {
      slug: "conference-dates",
      label: "Conference & Summit dates",
      description: "Global Entrepreneurship Summit 2027 and Companion Research Conference convening days.",
      date: null,
      displayDate: "[TBD]",
      targetRoute: "/programme",
      kind: ImportantDateKind.CONFERENCE_DATES,
      showInDeadlineBar: false,
      showOnTimeline: true,
      sortOrder: 7,
    },
  ];

  for (const item of importantDates) {
    await prisma.importantDate.upsert({
      where: { slug: item.slug },
      update: item,
      create: item,
    });
  }

  // 3. Speakers (audited from ges-2026.vercel.app; bios marked placeholder until confirmed)
  const speakersData = [
    {
      slug: "alakh-pandey",
      name: "Alakh Pandey",
      designation: "FOUNDER",
      organisation: "PhysicsWallah",
      bio: "[Placeholder bio — not published on legacy 2026 site] Founder of PhysicsWallah, featured past speaker at Global Entrepreneurship Summit, IIT Kharagpur.",
      photoUrl: "/assets/legacy/speaker/AlakhPandey.founder.PW.webp",
      roleTag: SpeakerTag.KEYNOTE,
      sessionTitle: "Keynote Session — Global Entrepreneurship Summit",
      sortOrder: 1,
      featured: true,
    },
    {
      slug: "anupam-mittal",
      name: "Anupam Mittal",
      designation: "CO-FOUNDER",
      organisation: "Shaadi.com",
      bio: "[Placeholder bio — not published on legacy 2026 site] Co-Founder of Shaadi.com, featured past speaker at Global Entrepreneurship Summit, IIT Kharagpur.",
      photoUrl: "/assets/legacy/speaker/AnupamMittal.Cofounder.Shaadi.com.webp",
      roleTag: SpeakerTag.KEYNOTE,
      sessionTitle: "Keynote Session — Global Entrepreneurship Summit",
      sortOrder: 2,
      featured: true,
    },
    {
      slug: "arjun-malhotra",
      name: "Arjun Malhotra",
      designation: "CO-FOUNDER",
      organisation: "HCL",
      bio: "[Placeholder bio — not published on legacy 2026 site] Co-Founder of HCL, featured past speaker at Global Entrepreneurship Summit, IIT Kharagpur.",
      photoUrl: "/assets/legacy/speaker/ArjunMalhotra.cofounder.HCL.webp",
      roleTag: SpeakerTag.KEYNOTE,
      sessionTitle: "Keynote Session — Global Entrepreneurship Summit",
      sortOrder: 3,
      featured: true,
    },
    {
      slug: "kartik-kumar-marshan",
      name: "Kartik Kumar Marshan",
      designation: "FORMER CMO",
      organisation: "Mastercard",
      bio: "[Placeholder bio — not published on legacy 2026 site] Former CMO at Mastercard, featured past speaker at Global Entrepreneurship Summit, IIT Kharagpur.",
      photoUrl: "/assets/legacy/speaker/KartiKumarMarshan.FormerCMO.Mastercard.webp",
      roleTag: SpeakerTag.PANEL_MEMBER,
      sessionTitle: "Fireside Chat — Global Entrepreneurship Summit",
      sortOrder: 4,
      featured: true,
    },
    {
      slug: "nitin-gadkari",
      name: "Nitin Gadkari",
      designation: "MINISTER",
      organisation: "Ministry of Road Transport and Highways",
      bio: "[Placeholder bio — not published on legacy 2026 site] Minister, Ministry of Road Transport and Highways, featured past speaker at GES.",
      photoUrl: "/assets/legacy/speaker/NitinGadkari.Minister.MinistryofRoadtransportandHighways.webp",
      roleTag: SpeakerTag.KEYNOTE,
      sessionTitle: "Keynote Session — Global Entrepreneurship Summit",
      sortOrder: 5,
      featured: true,
    },
    {
      slug: "rajat-sharma",
      name: "Rajat Sharma",
      designation: "CHAIRMAN",
      organisation: "India TV",
      bio: "[Placeholder bio — not published on legacy 2026 site] Chairman of India TV, featured past speaker at Global Entrepreneurship Summit.",
      photoUrl: "/assets/legacy/speaker/RajatSharma.Chairman.India.webp",
      roleTag: SpeakerTag.PANEL_MEMBER,
      sessionTitle: "Fireside Chat — Global Entrepreneurship Summit",
      sortOrder: 6,
      featured: true,
    },
    {
      slug: "rajni-hasija",
      name: "Rajni Hasija",
      designation: "FORMER DIRECTOR",
      organisation: "IRCTC",
      bio: "[Placeholder bio — not published on legacy 2026 site] Former Director of IRCTC, featured past speaker at Global Entrepreneurship Summit.",
      photoUrl: "/assets/legacy/speaker/RajniHasija.FormerDirector.IRCTC.webp",
      roleTag: SpeakerTag.PANEL_MEMBER,
      sessionTitle: "Panel Discussion — Global Entrepreneurship Summit",
      sortOrder: 7,
      featured: true,
    },
    {
      slug: "ritesh-aggarwal",
      name: "Ritesh Aggarwal",
      designation: "CO-FOUNDER",
      organisation: "OYO",
      bio: "[Placeholder bio — not published on legacy 2026 site] Co-Founder of OYO, featured past speaker at Global Entrepreneurship Summit.",
      photoUrl: "/assets/legacy/speaker/RiteshAggarwal.Cofounder.OYO.webp",
      roleTag: SpeakerTag.KEYNOTE,
      sessionTitle: "Keynote Session — Global Entrepreneurship Summit",
      sortOrder: 8,
      featured: true,
    },
    {
      slug: "sean-sohn",
      name: "Sean Sohn",
      designation: "CEO",
      organisation: "Krafton",
      bio: "[Placeholder bio — not published on legacy 2026 site] CEO of Krafton, featured past speaker at Global Entrepreneurship Summit.",
      photoUrl: "/assets/legacy/speaker/SeanSohn.CEO.Krafton.webp",
      roleTag: SpeakerTag.KEYNOTE,
      sessionTitle: "Keynote Session — Global Entrepreneurship Summit",
      sortOrder: 9,
      featured: true,
    },
    {
      slug: "smriti-irani",
      name: "Smriti Irani",
      designation: "FORMER MINISTER",
      organisation: "Ministry of Women and Child Development",
      bio: "[Placeholder bio — not published on legacy 2026 site] Former Minister, Ministry of Women and Child Development, featured past speaker at GES.",
      photoUrl: "/assets/legacy/speaker/Smritiirani.Formerminister.ministryofwomenandchilddev.webp",
      roleTag: SpeakerTag.KEYNOTE,
      sessionTitle: "Keynote Session — Global Entrepreneurship Summit",
      sortOrder: 10,
      featured: true,
    },
    {
      slug: "sundar-pichai",
      name: "Sundar Pichai",
      designation: "CEO",
      organisation: "Google",
      bio: "[Placeholder bio — not published on legacy 2026 site] CEO of Google, featured past speaker at Global Entrepreneurship Summit, IIT Kharagpur.",
      photoUrl: "/assets/legacy/speaker/SundarPichai.CEO.Google.webp",
      roleTag: SpeakerTag.KEYNOTE,
      sessionTitle: "Keynote Session — Global Entrepreneurship Summit",
      sortOrder: 11,
      featured: true,
    },
    {
      slug: "suresh-prabhu",
      name: "Suresh Prabhu",
      designation: "FORMER MINISTER",
      organisation: "Ministry of Railways",
      bio: "[Placeholder bio — not published on legacy 2026 site] Former Minister, Ministry of Railways, featured past speaker at GES.",
      photoUrl: "/assets/legacy/speaker/SureshPrabhu.FormerMinister.MinistryofRailways.webp",
      roleTag: SpeakerTag.WORKSHOP_LEAD,
      sessionTitle: "Policy & Infrastructure Dialogue — GES",
      sortOrder: 12,
      featured: true,
    },
  ];

  await prisma.speaker.deleteMany({
    where: { slug: { startsWith: "speaker-name-" } },
  });

  const speakerMap: Record<string, string> = {};
  for (const sp of speakersData) {
    const saved = await prisma.speaker.upsert({
      where: { slug: sp.slug },
      update: sp,
      create: sp,
    });
    speakerMap[sp.slug] = saved.id;
  }

  // 4. Topics (Discussion tracks)
  const topicsData = [
    {
      slug: "deep-tech-commercialization",
      trackCode: "TRK-01",
      title: "Deep-Tech Commercialization & University Spinouts [Placeholder]",
      description:
        "Examines lab-to-market pathways, technology transfer offices, IP strategy, and early translational capital for science-driven startups.",
      featuredOnHome: true,
      sortOrder: 1,
    },
    {
      slug: "sustainable-inclusive-ventures",
      trackCode: "TRK-02",
      title: "Climate Resilience & Inclusive Entrepreneurship [Placeholder]",
      description:
        "Explores circular business models, climate-tech deployment, and founder access across underserved geographies.",
      featuredOnHome: true,
      sortOrder: 2,
    },
    {
      slug: "venture-finance-policy",
      trackCode: "TRK-03",
      title: "Venture Finance, Public Policy & Ecosystem Design [Placeholder]",
      description:
        "Investigates sovereign catalytic funds, angel networks, cross-border regulations, and regional cluster competitiveness.",
      featuredOnHome: true,
      sortOrder: 3,
    },
    {
      slug: "ai-digital-enterprise",
      trackCode: "TRK-04",
      title: "AI-Native Operations & Digital Platforms [Placeholder]",
      description:
        "Studies productivity shifts, governance risks, and platform economics in small and rapidly scaling firms.",
      featuredOnHome: false,
      sortOrder: 4,
    },
    {
      slug: "social-enterprise-impact",
      trackCode: "TRK-05",
      title: "Social Enterprises & Impact Measurement [Placeholder]",
      description:
        "Focuses on blended finance, outcome verification, and hybrid organizational governance.",
      featuredOnHome: false,
      sortOrder: 5,
    },
    {
      slug: "entrepreneurial-education",
      trackCode: "TRK-06",
      title: "Entrepreneurial Pedagogy & Founder Well-Being [Placeholder]",
      description:
        "Covers experiential venture curricula, teaching cases, and founder resilience across startup lifecycles.",
      featuredOnHome: false,
      sortOrder: 6,
    },
  ];

  for (const topic of topicsData) {
    await prisma.topic.upsert({
      where: { slug: topic.slug },
      update: topic,
      create: topic,
    });
  }

  // 5. Sessions (Panel Discussion, Keynote Session, Workshop)
  const existingSessionCount = await prisma.session.count();
  if (existingSessionCount === 0) {
    const sessionsToCreate = [
      {
        kind: SessionKind.PANEL,
        title: "Academia-Industry Spinouts & IP Commercialization [Placeholder]",
        description:
          "Moderated dialogue among founders, university TTO heads, and institutional investors on unlocking research commercialization.",
        dateText: "[TBD]",
        timeText: "11:00 – 12:30 IST [TBD]",
        room: "Plenary Hall A [TBD]",
        seatLimit: null,
        sortOrder: 1,
        speakerSlugs: ["rajat-sharma", "rajni-hasija"],
      },
      {
        kind: SessionKind.PANEL,
        title: "Regulatory Sandboxes & Cross-Border Scaling [Placeholder]",
        description:
          "Policymakers and venture operators evaluate policy tools that help startups expand internationally.",
        dateText: "[TBD]",
        timeText: "14:30 – 16:00 IST [TBD]",
        room: "Policy Forum Room [TBD]",
        seatLimit: null,
        sortOrder: 2,
        speakerSlugs: ["kartik-kumar-marshan", "anupam-mittal"],
      },
      {
        kind: SessionKind.KEYNOTE,
        title: "Opening Keynote: Frontier Entrepreneurship in 2027 [Placeholder]",
        description:
          "Inaugural summit address examining global venture cycles, scientific entrepreneurship, and institutional collaboration.",
        dateText: "[TBD]",
        timeText: "09:30 – 10:30 IST [TBD]",
        room: "Main Auditorium [TBD]",
        seatLimit: null,
        sortOrder: 1,
        speakerSlugs: ["alakh-pandey"],
      },
      {
        kind: SessionKind.KEYNOTE,
        title: "Closing Keynote: Scaling Capital-Efficient Ventures [Placeholder]",
        description:
          "Lessons on durable unit economics, international talent, and patient capital in uncertain macro climates.",
        dateText: "[TBD]",
        timeText: "16:30 – 17:30 IST [TBD]",
        room: "Main Auditorium [TBD]",
        seatLimit: null,
        sortOrder: 2,
        speakerSlugs: ["ritesh-aggarwal"],
      },
      {
        kind: SessionKind.WORKSHOP,
        title: "Workshop: Translating Research into Venture Pilots [Placeholder]",
        description:
          "Interactive clinic for founders and researchers covering customer discovery, pilot contracts, and non-dilutive grants.",
        dateText: "[TBD]",
        timeText: "10:30 – 12:30 IST [TBD]",
        room: "Workshop Studio 1 [TBD]",
        seatLimit: 40,
        sortOrder: 1,
        speakerSlugs: ["suresh-prabhu"],
      },
      {
        kind: SessionKind.WORKSHOP,
        title: "Workshop: Mixed-Methods Design for Entrepreneurship Papers [Placeholder]",
        description:
          "Hands-on methodology clinic for doctoral candidates and early-career researchers preparing journal submissions.",
        dateText: "[TBD]",
        timeText: "14:00 – 16:00 IST [TBD]",
        room: "Seminar Room 2 [TBD]",
        seatLimit: 35,
        sortOrder: 2,
        speakerSlugs: ["sean-sohn"],
      },
    ];

    for (const s of sessionsToCreate) {
      await prisma.session.create({
        data: {
          kind: s.kind,
          title: s.title,
          description: s.description,
          dateText: s.dateText,
          timeText: s.timeText,
          room: s.room,
          seatLimit: s.seatLimit,
          sortOrder: s.sortOrder,
          speakers: {
            create: s.speakerSlugs
              .map((slug) => speakerMap[slug])
              .filter(Boolean)
              .map((speakerId) => ({ speakerId })),
          },
        },
      });
    }
  }

  // 6. Fee Categories (for Conference Registration)
  const feeCategories = [
    {
      slug: "presenter",
      name: "Presenter (Author)",
      description: "For authors presenting an accepted abstract, paper, case study, or pitch deck.",
      earlyBirdInr: 4500,
      regularInr: 6000,
      earlyBirdUsd: 90,
      regularUsd: 120,
      sortOrder: 1,
      active: true,
    },
    {
      slug: "delegate",
      name: "Delegate (Academic / Industry)",
      description: "Full access to all Research Conference tracks, plenary sessions, and proceedings.",
      earlyBirdInr: 5500,
      regularInr: 7500,
      earlyBirdUsd: 110,
      regularUsd: 150,
      sortOrder: 2,
      active: true,
    },
    {
      slug: "student",
      name: "Student / Doctoral Scholar",
      description: "Reduced rate for enrolled undergraduate, postgraduate, and PhD students (valid ID required).",
      earlyBirdInr: 2500,
      regularInr: 3500,
      earlyBirdUsd: 50,
      regularUsd: 70,
      sortOrder: 3,
      active: true,
    },
    {
      slug: "accompanying-person",
      name: "Accompanying Person",
      description: "Guest pass covering plenary access and summit hospitality sessions.",
      earlyBirdInr: 2000,
      regularInr: 2500,
      earlyBirdUsd: 40,
      regularUsd: 50,
      sortOrder: 4,
      active: true,
    },
  ];

  for (const cat of feeCategories) {
    await prisma.feeCategory.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
  }

  // 7. Accommodation Options (feature-flagged OFF by default in Event)
  const accommodationOptions = [
    {
      slug: "1-night-single",
      name: "1 Night — Single Occupancy [Placeholder]",
      nights: 1,
      roomType: "SINGLE",
      priceInr: 3500,
      priceUsd: 55,
      active: true,
      sortOrder: 1,
    },
    {
      slug: "2-nights-single",
      name: "2 Nights — Single Occupancy [Placeholder]",
      nights: 2,
      roomType: "SINGLE",
      priceInr: 6800,
      priceUsd: 105,
      active: true,
      sortOrder: 2,
    },
    {
      slug: "3-nights-single",
      name: "3 Nights — Single Occupancy [Placeholder]",
      nights: 3,
      roomType: "SINGLE",
      priceInr: 9900,
      priceUsd: 150,
      active: true,
      sortOrder: 3,
    },
    {
      slug: "2-nights-double",
      name: "2 Nights — Double Occupancy [Placeholder]",
      nights: 2,
      roomType: "DOUBLE",
      priceInr: 9000,
      priceUsd: 140,
      active: true,
      sortOrder: 4,
    },
  ];

  for (const acc of accommodationOptions) {
    await prisma.accommodationOption.upsert({
      where: { slug: acc.slug },
      update: acc,
      create: acc,
    });
  }

  // 8. Gallery Images (8 placeholder items)
  const existingGallery = await prisma.galleryImage.count();
  if (existingGallery === 0) {
    const galleryItems = [
      { title: "Plenary Keynote Hall [Placeholder]", caption: "Opening plenary address placeholder visual.", imageUrl: "/images/placeholders/gallery-1.svg", eventTag: "GES 2027", year: 2027, sortOrder: 1 },
      { title: "Research Paper Symposium [Placeholder]", caption: "Scholarly track presentation placeholder visual.", imageUrl: "/images/placeholders/gallery-2.svg", eventTag: "Research Conference", year: 2027, sortOrder: 2 },
      { title: "Founders Roundtable [Placeholder]", caption: "Executive dialogue placeholder visual.", imageUrl: "/images/placeholders/gallery-3.svg", eventTag: "GES 2027", year: 2026, sortOrder: 3 },
      { title: "Workshop Studio [Placeholder]", caption: "Capacity-limited workshop session placeholder.", imageUrl: "/images/placeholders/gallery-4.svg", eventTag: "GES 2027", year: 2026, sortOrder: 4 },
      { title: "Poster Exhibition [Placeholder]", caption: "Research poster showcase placeholder visual.", imageUrl: "/images/placeholders/gallery-5.svg", eventTag: "Research Conference", year: 2026, sortOrder: 5 },
      { title: "Ecosystem Networking [Placeholder]", caption: "Cross-sector networking placeholder visual.", imageUrl: "/images/placeholders/gallery-6.svg", eventTag: "GES 2027", year: 2025, sortOrder: 6 },
      { title: "Policy Panel Stage [Placeholder]", caption: "Public policy panel placeholder visual.", imageUrl: "/images/placeholders/gallery-1.svg", eventTag: "GES 2027", year: 2025, sortOrder: 7 },
      { title: "Campus Venue Atrium [Placeholder]", caption: "Host venue placeholder visual.", imageUrl: "/images/placeholders/gallery-2.svg", eventTag: "Research Conference", year: 2027, sortOrder: 8 },
    ];
    await prisma.galleryImage.createMany({ data: galleryItems });
  }

  // 9. Policy & Guidelines Pages
  const pages = [
    {
      slug: "terms",
      title: "Terms & Conditions",
      summary: "Terms governing registration, payment, cancellation, and participation in GES 2027 and the Research Conference.",
      contentMarkdown: `## 1. Scope\nThese placeholder Terms & Conditions govern participation in **Global Entrepreneurship Summit 2027 (GES 2027)** and the **GES 2027 Research Conference**. Update this document from the Admin Console prior to public launch.\n\n## 2. Registration & Fees\n- Registrations are confirmed only upon completion of free GES registration or verified payment settlement for the Research Conference.\n- Early-bird fees apply automatically until the published Early Bird Registration Deadline.\n\n## 3. Substitutions & Cancellations\n- Delegate substitutions and refund windows follow the secretariat policy [TBD].\n\n## 4. Intellectual Property\nAuthors retain copyright over submitted manuscripts while granting the organisers a non-exclusive licence to publish accepted abstracts in conference materials.`,
      templateFileUrl: null,
    },
    {
      slug: "privacy",
      title: "Privacy Policy",
      summary: "How we collect, process, store, and honour data export/deletion requests for participants.",
      contentMarkdown: `## 1. Data We Collect\nWe collect only the personal information you explicitly provide during account creation, event registration, paper submission, or contact enquiries.\n\n## 2. Purpose & Legal Basis\nYour data is processed solely to administer GES 2027 and the GES 2027 Research Conference, issue receipts and submission updates, and maintain event safety.\n\n## 3. Payment Security\nCard and UPI payment credentials are handled exclusively by our PCI-DSS compliant payment gateway (Razorpay). No card numbers are stored on our servers.\n\n## 4. Data Retention & Your Rights\nYou may request a copy (JSON/CSV export) or permanent deletion of your personal data at any time by contacting the Secretariat.`,
      templateFileUrl: null,
    },
    {
      slug: "code-of-conduct",
      title: "Code of Conduct",
      summary: "Expected standards of respectful, inclusive, and scholarly conduct across all summit and conference spaces.",
      contentMarkdown: `## Commitment to Respectful Exchange\nGES 2027 and the GES 2027 Research Conference are dedicated to providing a harassment-free, inclusive experience for everyone regardless of background, career stage, institution, gender, disability, or viewpoint.\n\n## Expected Behaviour\n- Engage in constructive, evidence-based debate.\n- Respect room capacities, moderation guidelines, and confidentiality norms where stated.\n- Report any concerns promptly to the Secretariat desk or via our Contact page.`,
      templateFileUrl: null,
    },
    {
      slug: "guidelines",
      title: "Submission Guidelines & Template",
      summary: "Formatting requirements, length limits, citation style, and originality policy for Research Conference authors.",
      contentMarkdown: `## Submission Tracks & Formats\nAuthors may submit **Abstracts**, **Full Papers**, **Case Studies**, or **Pitch Decks** aligned with any published Discussion Track.\n\n## Length & File Limits\n- **Abstract**: Up to 300 words (live word counter enforced on the submission form; configurable by admins).\n- **Full Paper**: Recommended 4,000–7,000 words including references [TBD].\n- **Accepted File Formats**: PDF (\`.pdf\`) or Word (\`.docx\`), maximum 10 MB.\n\n## Citation Style\nPlease follow **APA 7th Edition** formatting for in-text citations and reference lists [TBD].\n\n## Originality & Ethics Policy\nAll submissions must represent original, unpublished work (or clearly disclosed work-in-progress) and must not be under simultaneous review elsewhere where prohibited. Authors must affirm the Originality Declaration prior to submission.`,
      templateFileUrl: "/api/template",
    },
  ];

  for (const page of pages) {
    await prisma.page.upsert({
      where: { slug: page.slug },
      update: page,
      create: page,
    });
  }

  // 10. Email Templates
  const templates = [
    {
      key: "registration_confirmation",
      name: "Registration Confirmation",
      subject: "[{{eventName}}] Registration Confirmed — {{registrationCode}}",
      bodyHtml: `<p>Dear {{name}},</p><p>Thank you for registering for <strong>{{eventName}}</strong>.</p><p><strong>Registration ID:</strong> {{registrationCode}}<br/><strong>Status:</strong> {{status}}<br/><strong>Amount Paid:</strong> {{amount}}</p><p>Venue: {{venue}} ({{dates}})</p><p>Regards,<br/>GES 2027 Secretariat</p>`,
      bodyText: `Dear {{name}},\n\nThank you for registering for {{eventName}}.\nRegistration ID: {{registrationCode}}\nStatus: {{status}}\nAmount Paid: {{amount}}\nVenue: {{venue}} ({{dates}})\n\nRegards,\nGES 2027 Secretariat`,
      variablesHint: "{{name}}, {{eventName}}, {{registrationCode}}, {{status}}, {{amount}}, {{venue}}, {{dates}}",
    },
    {
      key: "submission_confirmation",
      name: "Paper Submission Confirmation",
      subject: "[GES 2027 Conference] Submission Received — {{submissionCode}}",
      bodyHtml: `<p>Dear {{name}},</p><p>We have received your submission <strong>"{{title}}"</strong>.</p><p><strong>Submission ID:</strong> {{submissionCode}}<br/><strong>Track:</strong> {{track}}<br/><strong>Status:</strong> {{status}}</p><p>You may view, edit, or withdraw your submission in your account prior to the submission deadline.</p><p>Regards,<br/>GES 2027 Program Committee</p>`,
      bodyText: `Dear {{name}},\n\nWe have received your submission "{{title}}".\nSubmission ID: {{submissionCode}}\nTrack: {{track}}\nStatus: {{status}}\n\nYou may manage your submission in /account prior to the deadline.\n\nRegards,\nGES 2027 Program Committee`,
      variablesHint: "{{name}}, {{title}}, {{submissionCode}}, {{track}}, {{status}}",
    },
    {
      key: "submission_status_change",
      name: "Submission Status Update",
      subject: "[GES 2027 Conference] Status Update for {{submissionCode}}: {{status}}",
      bodyHtml: `<p>Dear {{name}},</p><p>The status of your submission <strong>"{{title}}"</strong> ({{submissionCode}}) has been updated to <strong>{{status}}</strong>.</p><p><strong>Reviewer / Editorial Comment:</strong><br/>{{comment}}</p><p>Visit your account dashboard to view details.</p><p>Regards,<br/>GES 2027 Program Committee</p>`,
      bodyText: `Dear {{name}},\n\nThe status of your submission "{{title}}" ({{submissionCode}}) has been updated to {{status}}.\n\nComment:\n{{comment}}\n\nVisit /account for details.\n\nRegards,\nGES 2027 Program Committee`,
      variablesHint: "{{name}}, {{title}}, {{submissionCode}}, {{status}}, {{comment}}",
    },
    {
      key: "email_verification",
      name: "Account Email Verification",
      subject: "Verify your GES 2027 account email",
      bodyHtml: `<p>Dear {{name}},</p><p>Please verify your email address by clicking the link below:</p><p><a href="{{verifyUrl}}">Verify Email Address</a></p><p>This link expires in 24 hours.</p>`,
      bodyText: `Dear {{name}},\n\nPlease verify your email address by opening: {{verifyUrl}}\n\nThis link expires in 24 hours.`,
      variablesHint: "{{name}}, {{verifyUrl}}",
    },
    {
      key: "password_reset",
      name: "Password Reset",
      subject: "Reset your GES 2027 account password",
      bodyHtml: `<p>Dear {{name}},</p><p>We received a request to reset your password. Click the link below to choose a new password:</p><p><a href="{{resetUrl}}">Reset Password</a></p><p>If you did not request this, you can safely ignore this email.</p>`,
      bodyText: `Dear {{name}},\n\nReset your password here: {{resetUrl}}\n\nIf you did not request this, please ignore this email.`,
      variablesHint: "{{name}}, {{resetUrl}}",
    },
  ];

  for (const tpl of templates) {
    await prisma.emailTemplate.upsert({
      where: { key: tpl.key },
      update: tpl,
      create: tpl,
    });
  }

  // 11. Default Super Admin (only if none exists yet, using env or safe dev default)
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@ges2027.example").toLowerCase();
  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    const adminPassword = process.env.ADMIN_PASSWORD || "ChangeMe123!";
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await prisma.user.create({
      data: {
        name: process.env.ADMIN_NAME || "GES Super Admin",
        email: adminEmail,
        emailVerified: new Date(),
        passwordHash,
        role: Role.SUPER_ADMIN,
        organisation: "GES 2027 Secretariat",
      },
    });
    console.log(`Created initial Super Admin: ${adminEmail}`);
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
