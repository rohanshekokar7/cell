export interface LegacyPoster {
  index: number;
  src: string;
  alt: string;
}

export const LEGACY_POSTERS: LegacyPoster[] = Array.from({ length: 29 }, (_, i) => ({
  index: i + 1,
  src: `/assets/legacy/poster/ph${i + 1}.png`,
  alt: `GES Event Moment ${i + 1}`,
}));

export const LEGACY_VIDEOS = [
  {
    id: "event-highlights",
    label: "Event Highlights",
    src: "/assets/legacy/videos/v11.mp4",
  },
  {
    id: "networking-events",
    label: "Networking Events",
    src: "/assets/legacy/videos/v22.mp4",
  },
];

export const LEGACY_ABOUT_BLOCKS = [
  {
    eyebrow: "ABOUT GES",
    tag: "FUELING IDEAS",
    heading: "About GES?",
    text: "The Global Entrepreneurship Summit (GES) is IIT Kharagpur's annual international corporate summit, organized by the Entrepreneurship Cell. Since its inception in 2007, GES has become India's largest student-run entrepreneurial summit, attracting visionaries from across industries.",
    image: "/assets/legacy/assets/about1-XcE6sFxG.jpg",
    alt: "Global Entrepreneurship Summit keynote and audience at IIT Kharagpur",
  },
  {
    eyebrow: "COMMUNITY",
    tag: "CONNECTING LEADERS",
    heading: "A Hub for Visionaries",
    text: "GES brings together academicians, innovative entrepreneurs, industry leaders, venture capitalists, and ambitious students. It's a space for sharing ideas, showcasing entrepreneurial journeys, and building connections that inspire growth.",
    image: "/assets/legacy/assets/about5-DxPTuv0v.JPG",
    alt: "Entrepreneurs and leaders networking during GES",
  },
  {
    eyebrow: "VISION",
    tag: "SHAPING TOMORROW",
    heading: "Empowering the Future",
    text: "With a commitment to driving innovation and fostering entrepreneurial excellence, GES empowers individuals to dream big, collaborate, and shape the future of global business and innovation.",
    image: "/assets/legacy/assets/about9-D55qqG5H.png",
    alt: "Startup showcase and innovation dialogue at GES",
  },
];

export const LEGACY_WHY_ATTEND_GROUPS = [
  {
    group: "Startups",
    items: [
      "Mentorship, team-building, resource access and funding opportunities for selected student teams",
      "Access to free incubation and patenting support by IIT Kharagpur for selected startup teams",
    ],
  },
  {
    group: "Students",
    items: [
      "Access to structured upskilling modules, projects and internship programs for students",
    ],
  },
  {
    group: "Partnering Institutes",
    items: [
      "Long term collaborations of partnering institutes with IIT Kharagpur for Entrepreneurship activities",
      "Collaboration with IIT Kharagpur labs for product development and Research",
      "Opportunities to co-host IIC activities",
    ],
  },
];

export const LEGACY_IMPACT_COUNTERS = [
  { value: "60+", label: "SPEAKERS" },
  { value: "2700+", label: "PARTICIPANTS" },
  { value: "300+", label: "STARTUPS" },
  { value: "18M+", label: "MILLION AT STAKE" },
  { value: "1.2CR+", label: "EMPRESARIO" },
];

export const LEGACY_STARTUP_INITIATIVES = [
  {
    num: "01",
    title: "Intern Carnival",
    description:
      "Intern Carnival is a curated event providing startups an exciting opportunity to hire interns from a pool of talented IIT Kharagpur students and enthusiastic GES '24 participants.",
    image: "/assets/legacy/assets/ini1-CkKuwpYT.jpeg",
    alt: "Intern Carnival at GES",
  },
  {
    num: "02",
    title: "Investor Startup Connect",
    description:
      "Provides opportunities to startups for funding and mentoring by industry experts, with a chance to pitch to investors from varied sectors and top VCs from the country and even abroad!",
    image: "/assets/legacy/assets/ini2-DNZ34xPc.avif",
    alt: "Investor Startup Connect pitching session",
  },
  {
    num: "03",
    title: "Product Expo",
    description:
      "Showcase your innovative products in front of a vast audience comprising the tech-savvy generation of students, eminent entrepreneurs, industry leaders, and professors.",
    image: "/assets/legacy/assets/ini3-Bb4Bs5H7.jpg",
    alt: "Product Expo showcase booth",
  },
];

export const LEGACY_COMPETITIONS = [
  {
    id: "empresario",
    title: "Empresario",
    badge: "Prize Money • 1Cr+",
    description:
      "Empresario, IIT Kharagpur's annual business model competition, offers mentorship and a platform to pitch ideas to venture capitalists, angel investors, and industry leaders. Prize Money • 1Cr+",
    image: "/assets/legacy/assets/empresario-D9MXCza-.jpg",
    alt: "Empresario business model competition",
  },
  {
    id: "delhivery-way",
    title: "The Delhivery Way",
    badge: "Prize Pool • Rs 1.5 Lakhs",
    description:
      "Master the art of logistics with The Delhivery Way, presented by E-Cell, IIT Kharagpur in association with Delhivery. Solve high-stakes operational and customer experience challenges for a chance to win prizes worth Rs 1.5 Lakhs.",
    image: "/assets/legacy/assets/RD-BczLzcqA.jpg",
    alt: "The Delhivery Way competition",
  },
  {
    id: "truefoundry-prodedge",
    title: "TrueFoundry GenAI ProdEdge",
    badge: "Prize Pool • Rs 1.5 Lakhs",
    description:
      "Solve high-impact product challenges and sharpen your positioning strategy with ProdEdge, presented by E-Cell, IIT Kharagpur in association with TrueFoundry. Step into the world of product leadership to bridge the gap between thinking and execution for a chance to win prizes worth Rs 1.5 Lakhs.",
    image: "/assets/legacy/assets/businessgame-CvpCMmf8.jpg",
    alt: "TrueFoundry GenAI ProdEdge competition",
  },
  {
    id: "business-game",
    title: "Business Game",
    badge: "Prize Pool • Rs 50,000",
    description:
      "Unleash your entrepreneurial flair in Business Game, the ultimate test of strategic acumen where teams navigate complex market scenarios to build a winning venture. Compete on a national stage for a Rs 50,000 prize pool and prove your business brilliance.",
    image: "/assets/legacy/assets/businessgame-CvpCMmf8.jpg",
    alt: "Business Game strategy competition",
  },
  {
    id: "invest-o-spective",
    title: "Invest-O-Spective",
    badge: "Prize Pool • Rs 1.5 Lakhs",
    description:
      "Step into the shoes of an investor to synthesize data, refine your logical reasoning, and pitch innovative startup solutions. Join this premier case study competition by E-Cell IIT Kharagpur to showcase your financial acumen and claim your share of Rs 1.5 Lakhs.",
    image: "/assets/legacy/assets/invest-o-spective-DjJnBex5.jpg",
    alt: "Invest-O-Spective case study competition",
  },
];

export const LEGACY_EVENTS_HIGHLIGHTS = [
  {
    id: "keynote-sessions",
    title: "Keynote Sessions",
    description:
      "Distinguished speakers deliver impactful addresses, providing insights, inspiration, and setting the tone for GES with their expertise in entrepreneurship.",
    image: "/assets/legacy/assets/event1-DdOAbbho.png",
    alt: "Keynote Sessions at GES",
  },
  {
    id: "workshops",
    title: "Workshops",
    description:
      "Interactive sessions where participants engage in hands-on activities, fostering skill development, and practical knowledge in various aspects of entrepreneurship.",
    image: "/assets/legacy/assets/event2-CWSShDmY.png",
    alt: "Workshops at GES",
  },
  {
    id: "fireside-chats",
    title: "Fireside Chats",
    description:
      "Intimate conversations between accomplished individuals, offering a relaxed platform to discuss personal experiences, challenges, and strategies in the entrepreneurial journey.",
    image: "/assets/legacy/assets/event3-COQfNM1A.png",
    alt: "Fireside Chats at GES",
  },
];

export const LEGACY_TESTIMONIALS = [
  {
    quote:
      "The entrepreneurship cell of IIT Kharagpur does an awesome work increasing the awareness interest desire of the budding ventures. I wish them the very best. Thank you.",
    author: "Mr. Ram Gopal",
    role: "CEO, Barclays Bank",
  },
  {
    quote:
      "Summit like GES brings Corporates startups VCs together. It is not just an event a field to nurture ideas associated with the commercialization of ideas.",
    author: "Mr. Aloknath De",
    role: "CTO, Samsung R&D",
  },
  {
    quote:
      "Amazing event truly inspiring for all budding young entrepreneurs who were there for the event.",
    author: "Mr. Kishore Jayaraman",
    role: "President, Rolls-Royce, India & South Asia",
  },
];

export const LEGACY_SPONSORS_CURRENT = [
  { tier: "TITLE MEDIA PARTNER", src: "/assets/legacy/sponsor26/Title_Media_Partner_2_2026.png", alt: "Title Media Partner" },
  { tier: "CO-TITLE PARTNER", src: "/assets/legacy/sponsor26/C0_Title_Partner_2026.png", alt: "Co-Title Partner" },
  { tier: "TITLE MEDIA PARTNER", src: "/assets/legacy/sponsors/Titlemediapartner.png.png", alt: "Title Media Partner" },
  { tier: "ASSOCIATE PARTNERS", src: "/assets/legacy/sponsor26/Associate_Partner_1_2026.png", alt: "Associate Partner 1" },
  { tier: "ASSOCIATE PARTNERS", src: "/assets/legacy/sponsor26/Associate_partner_2_2026.jpg", alt: "Associate Partner 2" },
  { tier: "ASSOCIATE PARTNERS", src: "/assets/legacy/sponsor26/Associate_Partner_3_2026.jpeg", alt: "Associate Partner 3" },
  { tier: "ASSOCIATE PARTNERS", src: "/assets/legacy/sponsor26/Associate_partner_4_2026.png", alt: "Associate Partner 4" },
  { tier: "STRATEGIC PARTNER", src: "/assets/legacy/sponsor26/Strategic_Partner_2026.jpg", alt: "Strategic Partner" },
  { tier: "CAP TITLE PARTNER", src: "/assets/legacy/sponsor26/CAP_Title_Partner_7_2026.jpeg", alt: "CAP Title Partner" },
  { tier: "CAP PARTNER", src: "/assets/legacy/sponsor26/CAP_Title_Partner_1_2026.png", alt: "Cap Partner 1" },
  { tier: "CAP PARTNER", src: "/assets/legacy/sponsor26/CAP_Title_Partner_2_2026.png", alt: "Cap Partner 2" },
  { tier: "CAP PARTNER", src: "/assets/legacy/sponsor26/CAP_Title_Partner_3_2026.png", alt: "Cap Partner 3" },
  { tier: "CAP PARTNER", src: "/assets/legacy/sponsor26/CAP_Title_Partner_4_2026.png", alt: "Cap Partner 4" },
  { tier: "CAP PARTNER", src: "/assets/legacy/sponsor26/CAP_Title_Partner_5_2026.png", alt: "Cap Partner 5" },
  { tier: "CAP PARTNER", src: "/assets/legacy/sponsor26/CAP_Title_Partner_6_2026.jpeg", alt: "Cap Partner 6" },
  { tier: "AUTOMOBILE PARTNERS", src: "/assets/legacy/sponsor26/Automobile_Partner_2026.png", alt: "Automobile Partner" },
  { tier: "CORPORATE PARTNERS", src: "/assets/legacy/sponsor26/Corporate_Partner_1_2026.svg", alt: "Corporate Partner 1" },
  { tier: "CORPORATE PARTNERS", src: "/assets/legacy/sponsor26/Corporate_Partner_2_2026.png", alt: "Corporate Partner 2" },
  { tier: "CORPORATE PARTNERS", src: "/assets/legacy/sponsor26/Corporate_Partner_3_2026.jpeg", alt: "Corporate Partner 3" },
  { tier: "ACCOMMODATION PARTNER", src: "/assets/legacy/sponsor26/Accomodation_partner_2026.PNG", alt: "Accommodation Partner" },
  { tier: "MERCHANDISE PARTNER", src: "/assets/legacy/sponsor26/Merchandise_Partner_2026.jpeg", alt: "Merchandise Partner" },
  { tier: "TICKETING PARTNER", src: "/assets/legacy/sponsor26/Ticketing_Partner_2026.svg", alt: "Ticketing Partner" },
  { tier: "TECHNOLOGY PARTNER", src: "/assets/legacy/sponsor26/Technology_Partner_2026.png", alt: "Technology Partner" },
  { tier: "STUDY ABROAD PARTNERS", src: "/assets/legacy/sponsor26/Study_Abroad_Partner_2026.jpeg", alt: "Study Abroad Partner" },
  { tier: "OFFICIAL BEVERAGE PARTNER", src: "/assets/legacy/sponsor26/Official_Beverage_Partner_2026.png", alt: "Official Beverage Partner" },
  { tier: "ENTERTAINMENT PARTNER", src: "/assets/legacy/sponsor26/Entertainment_Partner_2026.png", alt: "Entertainment Partner" },
  { tier: "EXCLUSIVE EXPERIENCE PARTNER", src: "/assets/legacy/sponsor26/Klook-Logo.png", alt: "Exclusive Experience Partner" },
  { tier: "GAMING PARTNER", src: "/assets/legacy/sponsor26/Gaming_Partner_2026.png", alt: "Gaming Partner" },
  { tier: "HOSPITALITY PARTNER", src: "/assets/legacy/sponsor26/Hospitality_Partner_2026.png", alt: "Hospitality Partner" },
  { tier: "HYDRATION PARTNER", src: "/assets/legacy/sponsor26/Hydration_Partner_2026.png", alt: "Hydration Partner 1" },
  { tier: "HYDRATION PARTNER", src: "/assets/legacy/sponsor26/Hydration_Partner_2026_1.png", alt: "Hydration Partner 2" },
  { tier: "INCUBATION PARTNER", src: "/assets/legacy/sponsor26/Incubation_Partner_2026.jpeg", alt: "Incubation Partner" },
  { tier: "KNOWLEDGE PARTNER", src: "/assets/legacy/sponsor26/Knowledge_Partner_2026.webp", alt: "Knowledge Partner" },
  { tier: "LUXURY PARTNER", src: "/assets/legacy/sponsor26/Luxury_Partner_2026.jpeg", alt: "Luxury Partner" },
  ...Array.from({ length: 16 }, (_, i) => {
    const num = i + 1;
    const extByNum: Record<number, string> = {
      1: "png", 2: "jpg", 3: "jpeg", 4: "jpeg", 5: "png", 6: "jpg", 7: "jpg", 8: "png",
      9: "jpg", 10: "png", 11: "jpeg", 12: "jpeg", 13: "jpg", 14: "png", 15: "png", 16: "png",
    };
    return {
      tier: "MEDIA PARTNERS",
      src: `/assets/legacy/sponsor26/Media_Partner_${num}_2026.${extByNum[num]}`,
      alt: `Media Partner ${num}`,
    };
  }),
];

export const LEGACY_SPONSORS_PREVIOUS = [
  { tier: "TITLE PARTNER", src: "/assets/legacy/sponsors/titleparterner.png", alt: "Title Partner (Previous)" },
  { tier: "CO-TITLE PARTNER", src: "/assets/legacy/sponsors/cotitilepartner.png.png", alt: "Co-Title Partner (Previous)" },
  { tier: "MAJOR PARTNER", src: "/assets/legacy/sponsors/majorpartner.png.png", alt: "Major Partner (Previous)" },
  { tier: "STRATEGIC PARTNER", src: "/assets/legacy/sponsors/strategicpartner.png.png", alt: "Strategic Partner (Previous)" },
  { tier: "TITLE MEDIA PARTNER", src: "/assets/legacy/sponsors/Titlemediapartner.png.png", alt: "Title Media Partner (Previous)" },
  { tier: "PRODUCT EXPO TITLE PARTNER", src: "/assets/legacy/sponsors/productexpotitlepartner.png.png", alt: "Product Expo Title Partner" },
  { tier: "ASSOCIATE PARTNERS", src: "/assets/legacy/sponsors/associatepartners.png.png", alt: "Associate Partners (Previous)" },
  { tier: "MEDIA PARTNERS", src: "/assets/legacy/sponsors/mediapartners.png.png", alt: "Media Partners (Previous)" },
  { tier: "CORPORATE PARTNERS", src: "/assets/legacy/sponsors/coorporatepartner1.png", alt: "Corporate Partner 1 (Previous)" },
  { tier: "CORPORATE PARTNERS", src: "/assets/legacy/sponsors/coorporatepartners2.png", alt: "Corporate Partner 2 (Previous)" },
  { tier: "AUTOMOBILE PARTNERS", src: "/assets/legacy/sponsors/automobilepartners1.png", alt: "Automobile Partner 1 (Previous)" },
  { tier: "AUTOMOBILE PARTNERS", src: "/assets/legacy/sponsors/automobilepartner2.png", alt: "Automobile Partner 2 (Previous)" },
  { tier: "AUTOMOBILE PARTNERS", src: "/assets/legacy/sponsors/automobilepartner3.png", alt: "Automobile Partner 3 (Previous)" },
  { tier: "SILVER SPONSORS 2023", src: "/assets/legacy/sponsors/silversponsors2023.png.png", alt: "Silver Sponsors 2023" },
  { tier: "OTHER PARTNERS", src: "/assets/legacy/sponsors/otherpartners.png.png", alt: "Other Partners (Previous)" },
];

export const LEGACY_SPONSORSHIP_TEAM = [
  {
    name: "Divyansh Singh Solanki",
    role: "SENIOR MANAGER",
    department: "Corporate and Media Relations",
    email: "singh.divyansh@ecell-iitkgp.in",
    phone: "7869709748",
    photo: "/assets/legacy/divyansh.jpg",
  },
  {
    name: "Samarth Sharma",
    role: "SENIOR MANAGER",
    department: "Corporate and Media Relations | Public Relations",
    email: "sharma.samarth@ecell-iitkgp.in",
    phone: "8890054499",
    photo: "/assets/legacy/samartth.png",
  },
  {
    name: "Khush Duggar",
    role: "SENIOR MANAGER",
    department: "Corporate and Media Relations | Social Media Marketing",
    email: "duggar.khush@ecell-iitkgp.in",
    phone: "9922168000",
    photo: "/assets/legacy/khush.jpg",
  },
];

export const LEGACY_CONTACT_COORDINATOR = {
  name: "Satakshi Chauhan",
  role: "PUBLIC RELATIONS, EAD-LSM COORDINATOR",
  email: "satakshi@ecell-iitkgp.in",
  phone: "+91 91133 76876",
};
