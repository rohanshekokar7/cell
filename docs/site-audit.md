# Site Audit: `https://ges-2026.vercel.app/`

Audited at desktop (`1280×800`) and mobile (`390×844`). Screenshots saved to [old-home-desktop.png](file:///Users/rohanpradipshekokar/Downloads/GES%202027/docs/screenshots/old-home-desktop.png) and [old-home-mobile.png](file:///Users/rohanpradipshekokar/Downloads/GES%202027/docs/screenshots/old-home-mobile.png). All captured images/videos are downloaded under `/public/assets/legacy/`.

---

## 1. Sitemap & Routes

| Route | Access Pattern | Status on Legacy Site |
| --- | --- | --- |
| `/` | Direct load | 200 OK (SPA root) |
| `/sponsors` | Client-side nav click (`SPONSORS`) | 200 via React Router; **404 on direct URL load** (missing Vercel SPA rewrite) |
| `/contact` | Client-side nav click (`CONTACT`) | 200 via React Router; **404 on direct URL load** |
| `/register` | Footer link (`Register`) | **404 Not Found** even via client-side click |
| External Register | Header & CTA `REGISTER` buttons | `https://clients.forms.meraevents.ai/customForms/ges-2026` |

---

## 2. Exact Section Order & Word-for-Word Content

### Header (Every Page)
- **Logos** (linked to `/`):
  - `GES E-Cell home` (`/assets/ges-CntRP6jX.png`, alt `"GES E-Cell logo"`)
  - `IIT Kharagpur E-Cell home` (`./videos/e_cell.png`, alt `"IIT Kharagpur E-Cell logo"`)
- **Nav Links**:
  - `ABOUT` (`#about`)
  - `EVENTS` (`#events`)
  - `COMPETITIONS` (`#competitions`)
  - `SPEAKERS` (`#speakers`)
  - `SPONSORS` (`/sponsors`)
  - `CONTACT` (`/contact`)
- **Primary CTA**: `REGISTER` (`https://clients.forms.meraevents.ai/customForms/ges-2026`)

---

### Home Page (`/`) — Exact Section Order

1. **Hero** (`.hero-content-wrapper`, background video `/earth.mp4`)
   - Heading: `GLOBAL ENTREPRENEURSHIP SUMMIT 2026`
   - Theme line: `ODYSSEY OF OPULENCE`
   - Dates: `30ST JANUARY TO 1ST FEBRUARY`
   - CTA Button: `REGISTER`

2. **Event Moments Carousel** (`.poster-section`)
   - Eyebrow: `EXPLORE HIGHLIGHTS FROM OUR EXCLUSIVE EVENTS`
   - Heading: `EVENT MOMENTS`
   - Controls: `‹`, `›`, counter `1 / 29`
   - Images: `/poster/ph1.png` through `/poster/ph29.png` (alt `"Event Moment 1"` .. `"Event Moment 29"`)

3. **Video Gallery** (`.video-section`)
   - Heading: `VIDEO GALLERY`
   - Subheading: `EXPERIENCE THE ENERGY AND INNOVATION OF GES`
   - Videos & Labels:
     - `/videos/phoneweb.webm` (ambient phone/mobile preview)
     - `/videos/v11.mp4` — `Event Highlights`
     - `/videos/v22.mp4` — `Networking Events`

4. **About GES** (`#about`)
   - Block 1: Eyebrow `ABOUT GES` | Tag `FUELING IDEAS` | Heading `About GES?`
     - Text: `The Global Entrepreneurship Summit (GES) is IIT Kharagpur's annual international corporate summit, organized by the Entrepreneurship Cell. Since its inception in 2007, GES has become India's largest student-run entrepreneurial summit, attracting visionaries from across industries.`
     - Image: `/assets/about1-XcE6sFxG.jpg` (alt `"About slot 1 image 1"`)
   - Block 2: Tag `CONNECTING LEADERS` | Heading `A Hub for Visionaries`
     - Text: `GES brings together academicians, innovative entrepreneurs, industry leaders, venture capitalists, and ambitious students. It's a space for sharing ideas, showcasing entrepreneurial journeys, and building connections that inspire growth.`
     - Image: `/assets/about5-DxPTuv0v.JPG` (alt `"About slot 2 image 1"`)
   - Block 3: Tag `SHAPING TOMORROW` | Heading `Empowering the Future`
     - Text: `With a commitment to driving innovation and fostering entrepreneurial excellence, GES empowers individuals to dream big, collaborate, and shape the future of global business and innovation.`
     - Image: `/assets/about9-D55qqG5H.png` (alt `"About slot 3 image 1"`)

5. **Why Attend GES?** (`#why-ges`)
   - Eyebrow: `ATTENTION - STARTUPS, STUDENTS AND FACULTY!`
   - Heading: `WHY ATTEND GES?`
   - Lead: `Forge Long Term Bonds: Associate with E-Cell IIT Kharagpur for:`
   - Groups:
     - `Startups`:
       - `Mentorship, team-building, resource access and funding opportunities for selected student teams`
       - `Access to free incubation and patenting support by IIT Kharagpur for selected startup teams`
     - `Students`:
       - `Access to structured upskilling modules, projects and internship programs for students`
     - `Partnering Institutes`:
       - `Long term collaborations of partnering institutes with IIT Kharagpur for Entrepreneurship activities`
       - `Collaboration with IIT Kharagpur labs for product development and Research`
       - `Opportunities to co-host IIC activities`

6. **Impact Counters** (`#impact`)
   - `60+` `SPEAKERS`
   - `2700+` `PARTICIPANTS`
   - `300+` `STARTUPS`
   - `18M+` `MILLION AT STAKE`
   - `1.2CR+` `EMPRESARIO`

7. **For Startups (Scroll-Stack Initiatives)** (`#startup-events`)
   - Eyebrow: `FOR STARTUPS`
   - `01` `Intern Carnival`: `Intern Carnival is a curated event providing startups an exciting opportunity to hire interns from a pool of talented IIT Kharagpur students and enthusiastic GES '24 participants.` (`/assets/ini1-CkKuwpYT.jpeg`)
   - `02` `Investor Startup Connect`: `Provides opportunities to startups for funding and mentoring by industry experts, with a chance to pitch to investors from varied sectors and top VCs from the country and even abroad!` (`/assets/ini2-DNZ34xPc.avif`)
   - `03` `Product Expo`: `Showcase your innovative products in front of a vast audience comprising the tech-savvy generation of students, eminent entrepreneurs, industry leaders, and professors.` (`/assets/ini3-Bb4Bs5H7.jpg`)

8. **Competitions** (`#competitions`)
   - Heading: `COMPETITIONS`
   - Interactive selector buttons + detail card:
     1. `Empresario`: `Empresario, IIT Kharagpur's annual business model competition, offers mentorship and a platform to pitch ideas to venture capitalists, angel investors, and industry leaders. Prize Money • 1Cr+` (`/assets/empresario-D9MXCza-.jpg`)
     2. `The Delhivery Way`: `Master the art of logistics with The Delhivery Way, presented by E-Cell, IIT Kharagpur in association with Delhivery. Solve high-stakes operational and customer experience challenges for a chance to win prizes worth Rs 1.5 Lakhs.` (`/assets/RD-BczLzcqA.jpg`)
     3. `TrueFoundry GenAI ProdEdge`: `Solve high-impact product challenges and sharpen your positioning strategy with ProdEdge, presented by E-Cell, IIT Kharagpur in association with TrueFoundry. Step into the world of product leadership to bridge the gap between thinking and execution for a chance to win prizes worth Rs 1.5 Lakhs.` (`/assets/businessgame-CvpCMmf8.jpg`)
     4. `Business Game`: `Unleash your entrepreneurial flair in Business Game, the ultimate test of strategic acumen where teams navigate complex market scenarios to build a winning venture. Compete on a national stage for a Rs 50,000 prize pool and prove your business brilliance.` (`/assets/businessgame-CvpCMmf8.jpg`)
     5. `Invest-O-Spective`: `Step into the shoes of an investor to synthesize data, refine your logical reasoning, and pitch innovative startup solutions. Join this premier case study competition by E-Cell IIT Kharagpur to showcase your financial acumen and claim your share of Rs 1.5 Lakhs.` (`/assets/invest-o-spective-DjJnBex5.jpg`)

9. **Events** (`#events`)
   - Heading: `EVENTS`
   - `Keynote Sessions`: `Distinguished speakers deliver impactful addresses, providing insights, inspiration, and setting the tone for GES with their expertise in entrepreneurship.` — `READ MORE →` (`/assets/event1-DdOAbbho.png`)
   - `Workshops`: `Interactive sessions where participants engage in hands-on activities, fostering skill development, and practical knowledge in various aspects of entrepreneurship.` — `READ MORE →` (`/assets/event2-CWSShDmY.png`)
   - `Fireside Chats`: `Intimate conversations between accomplished individuals, offering a relaxed platform to discuss personal experiences, challenges, and strategies in the entrepreneurial journey.` — `READ MORE →` (`/assets/event3-COQfNM1A.png`)

10. **Past Speakers (3-Row Marquee)** (`#speakers`)
    - Heading: `PAST SPEAKERS`
    - **Row 1**:
      - `Alakh Pandey` — `FOUNDER`, `PhysicsWallah` (`/speaker/AlakhPandey.founder.PW.webp`)
      - `Anupam Mittal` — `CO-FOUNDER`, `Shaadi.com` (`/speaker/AnupamMittal.Cofounder.Shaadi.com.webp`)
      - `Arjun Malhotra` — `CO-FOUNDER`, `HCL` (`/speaker/ArjunMalhotra.cofounder.HCL.webp`)
      - `Kartik Kumar Marshan` — `FORMER CMO`, `Mastercard` (`/speaker/KartiKumarMarshan.FormerCMO.Mastercard.webp`)
    - **Row 2**:
      - `Nitin Gadkari` — `MINISTER`, `Ministry of Road Transport and Highways` (`/speaker/NitinGadkari.Minister.MinistryofRoadtransportandHighways.webp`)
      - `Rajat Sharma` — `CHAIRMAN`, `India TV` (`/speaker/RajatSharma.Chairman.India.webp`)
      - `Rajni Hasija` — `FORMER DIRECTOR`, `IRCTC` (`/speaker/RajniHasija.FormerDirector.IRCTC.webp`)
      - `Ritesh Aggarwal` — `CO-FOUNDER`, `OYO` (`/speaker/RiteshAggarwal.Cofounder.OYO.webp`)
    - **Row 3**:
      - `Sean Sohn` — `CEO`, `Krafton` (`/speaker/SeanSohn.CEO.Krafton.webp`)
      - `Smriti Irani` — `FORMER MINISTER`, `Ministry of Women and Child Development` (`/speaker/Smritiirani.Formerminister.ministryofwomenandchilddev.webp`)
      - `Sundar Pichai` — `CEO`, `Google` (`/speaker/SundarPichai.CEO.Google.webp`)
      - `Suresh Prabhu` — `FORMER MINISTER`, `Ministry of Railways` (`/speaker/SureshPrabhu.FormerMinister.MinistryofRailways.webp`)

11. **Testimonials** (`.testimonials-section`)
    - Heading: `TESTIMONIALS`
    - `"The entrepreneurship cell of IIT Kharagpur does an awesome work increasing the awareness interest desire of the budding ventures. I wish them the very best. Thank you."` — `Mr. Ram Gopal`, `CEO, Barclays Bank`
    - `"Summit like GES brings Corporates startups VCs together. It is not just an event a field to nurture ideas associated with the commercialization of ideas."` — `Mr. Aloknath De`, `CTO, Samsung R&D`
    - `"Amazing event truly inspiring for all budding young entrepreneurs who were there for the event."` — `Mr. Kishore Jayaraman`, `President, Rolls-Royce, India & South Asia`

12. **Bottom CTA** (`#cta`)
    - Eyebrow: `GES 2026 • 30 JAN – 1 FEB`
    - Heading: `Fostering the spirit of entrepreneurship in the campus and beyond.`
    - Copy: `Join us to inspire innovation, foster entrepreneurship, and create a future without limits through marquee keynotes, hands-on workshops, intimate fireside chats, and global networking.`
    - Button: `REGISTER`

13. **Footer** (`.footer-constellation`)
    - Lead: `Join us to inspire innovation`
    - Form: Email input (`placeholder="Your mail address"`) + `REGISTER` button
    - Links: `Home` (`/`), `About` (`/#about`), `Competitions` (`/#competitions`), `Sponsors` (`/sponsors`), `Events` (`/#events`), `Speakers` (`/#speakers`), `Contact` (`/contact`), `Register` (`/register`)
    - Copyright: `© 2026 GES Entrepreneurship Cell`
    - Socials (`CONNECT WITH`): Facebook (`https://www.facebook.com/ecell.iitkgp`), Instagram (`https://www.instagram.com/ecell_iitkgp/`), LinkedIn (`https://www.linkedin.com/company/entrepreneurship-cell-iit-kharagpur/`)

---

### `/sponsors` Page (Client-Side SPA Route)
- Back link: `BACK TO SUMMIT`
- Eyebrow: `PARTNERS` | Tabs: `GES 2026` / `GES 2025`
- `Current Sponsors`: `Explore the brands, institutions, and innovation partners powering the Global Entrepreneurship Summit`
  - Tiers with 50 partner logos (`/sponsor26/*` & `/sponsors/Titlemediapartner.png.png`): `TITLE PARTNER`, `CO-TITLE PARTNER`, `TITLE MEDIA PARTNER`, `ASSOCIATE PARTNERS`, `STRATEGIC PARTNER`, `CAP TITLE PARTNER`, `CAP PARTNER`, `AUTOMOBILE PARTNERS`, `CORPORATE PARTNERS`, `ACCOMMODATION PARTNER`, `MERCHANDISE PARTNER`, `TICKETING PARTNER`, `TECHNOLOGY PARTNER`, `STUDY ABROAD PARTNERS`, `OFFICIAL BEVERAGE PARTNER`, `ENTERTAINMENT PARTNER`, `EXCLUSIVE EXPERIENCE PARTNER`, `GAMING PARTNER`, `HOSPITALITY PARTNER`, `HYDRATION PARTNER`, `INCUBATION PARTNER`, `KNOWLEDGE PARTNER`, `LUXURY PARTNER`, `MEDIA PARTNERS`.
- `Previous Sponsors` (`GES 2025` / `2023`): 15 logos (`/sponsors/*`) across `TITLE PARTNER`, `CO-TITLE PARTNER`, `MAJOR PARTNER`, `STRATEGIC PARTNER`, `TITLE MEDIA PARTNER`, `PRODUCT EXPO TITLE PARTNER`, `ASSOCIATE PARTNERS`, `MEDIA PARTNERS`, `CORPORATE PARTNERS`, `AUTOMOBILE PARTNERS`, `SILVER SPONSORS 2023`, `OTHER PARTNERS`.
- `GET IN TOUCH` / `Sponsorship Inquiries`:
  - `Divyansh Singh Solanki` — `SENIOR MANAGER`, `Corporate and Media Relations`, `singh.divyansh@ecell-iitkgp.in`, `7869709748` (`./divyansh.jpg`)
  - `Samarth Sharma` — `SENIOR MANAGER`, `Corporate and Media Relations| Public Relations`, `sharma.samarth@ecell-iitkgp.in`, `8890054499` (`./samartth.png`)
  - `Khush Duggar` — `SENIOR MANAGER`, `Corporate and Media Relations| Social Media Marketing`, `duggar.khush@ecell-iitkgp.in`, `9922168000` (`./khush.jpg`)

### `/contact` Page (Client-Side SPA Route)
- Back link: `BACK TO SUMMIT`
- Eyebrow: `GET IN TOUCH` | Heading: `Contact Us`
- Copy: `Connect with our team to explore partnerships, sponsorships, and collaboration opportunities`
- Contact card: `Satakshi Chauhan` — `PUBLIC RELATIONS, EAD-LSM COORDINATOR`, `satakshi@ecell-iitkgp.in`, `+91 91133 76876`

---

## 3. Colours, Fonts & Technical Weaknesses Found
- **Fonts**: `Montserrat, sans-serif` everywhere (no display/body contrast).
- **Palette**: Dark space/black background (`#000000` / `rgb(4, 2, 8)`), orange-amber accent (`rgba(235, 80, 2, ...)` / `#eb5002`), white text (`#ffffff`).
- **Weaknesses / Broken Items**:
  1. Direct requests to `/sponsors`, `/contact`, and `/register` return `404 NOT_FOUND` on Vercel.
  2. Footer `Register` link points to `/register` which 404s.
  3. Typo `"30ST JANUARY TO 1ST FEBRUARY"` in Hero.
  4. `READ MORE →` buttons on `#events` point to `href="#"` without opening content.
  5. Oversized unoptimized assets (e.g., `ges-CntRP6jX.png` is `15308×3742` pixels; `invest-o-spective-DjJnBex5.jpg` is `9248×6936`).
  6. Low-contrast card backgrounds (`rgba(255, 255, 255, 0.03)`).
  7. External registration form (`meraevents.ai`) with no paper submission, user accounts, or admin management.

---

## 4. Could Not Capture
- Speaker biographies (the 2026 site only displays name, role, and company in a marquee without bios or modal details — placeholder bios used where needed).
- `READ MORE →` modal content on `#events` (`href="#"` did not render dialogs).
- `docs/PRD.pdf` was not present in the repository; PRD requirements were derived from the user prompt's explicit PRD section references.
