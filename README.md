# Global Entrepreneurship Summit 2027 (GES 2027) & Research Conference

Production-ready Next.js (App Router, TypeScript strict mode) web application for **Global Entrepreneurship Summit 2027 (GES 2027)** and its companion **GES 2027 Research Conference**.

> **Placeholder Policy:** All dates default to `[TBD]`, sample speakers use fake names (`Speaker Name 1..6`), and organisations use `Organisation Name ...`. All content, dates, speakers, topics, sessions, fees, policies, and email templates are editable from the Admin Console (`/admin`).

## Tech Stack
- **Framework**: Next.js (App Router), React, TypeScript (`strict: true`)
- **Styling & UI**: Tailwind CSS v4, custom design tokens (`src/styles/tokens.css`), accessible UI primitives (including native `<dialog>` modals/lightboxes), `next/font/local` (self-hosted `Fraunces` + `Plus Jakarta Sans`)
- **Database**: PostgreSQL + Prisma ORM
- **Forms & Validation**: `react-hook-form` + shared Zod schemas (`src/lib/schemas/*`)
- **Authentication & RBAC**: Auth.js (NextAuth v5) with Credentials (`bcryptjs`), email verification, forgot/reset password, optional Google OAuth, rate limiting & account lockout, and role-based access (`SUPER_ADMIN`, `CONTENT_EDITOR`, `REGISTRATION_MANAGER`, `REVIEWER`)
- **Payments**: Razorpay hosted checkout behind a `PaymentProvider` interface (`src/lib/payments/*`) with server-side signature & webhook verification (`/api/payments/razorpay/webhook`) and a non-production dev mock mode
- **Email**: Resend or SMTP (Nodemailer) with DB-stored `EmailTemplate`s + `OutboxEmail` audit log
- **File Uploads**: S3/R2, Vercel Blob, or local disk fallback with strict server-side MIME/extension and size checks
- **Captcha & Analytics**: Cloudflare Turnstile (`TurnstileField`) + privacy-friendly analytics wrapper (`internal`, `plausible`, `umami`, `none`)
- **Testing**: Vitest (unit/logic) + Playwright + `@axe-core/playwright` (E2E + WCAG 2.1 AA checks at `360px` and `1280px`)

---

## Quick Start (Fresh Clone)

1. **Install dependencies**:
   ```bash
   npm install --legacy-peer-deps
   ```

2. **Configure environment**:
   ```bash
   cp .env.example .env
   ```
   Update `DATABASE_URL` and `AUTH_SECRET` (`openssl rand -base64 32`) in `.env`.

3. **Start PostgreSQL**:
   Using Docker Compose:
   ```bash
   docker compose up -d
   ```
   Or connect to local PostgreSQL / hosted Neon or Supabase.

4. **Push schema & seed placeholder data**:
   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```

5. **Create or promote a Super Admin** (optional if seeded via `ADMIN_EMAIL` / `ADMIN_PASSWORD`):
   ```bash
   npm run db:admin -- admin@ges2027.example StrongPass123! "GES Super Admin"
   ```

6. **Run the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) (or `/admin/login` for the Admin Console).

---

## Environment Variables (`.env.example`)

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string (`postgresql://...`) |
| `NEXT_PUBLIC_APP_URL` | Yes | Public origin URL (e.g., `https://ges2027.example` or `http://localhost:3000`) |
| `AUTH_SECRET` | Yes | Auth.js v5 secret (`openssl rand -base64 32`) |
| `AUTH_URL` | Yes | Auth.js canonical URL |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Optional | Enables Google OAuth sign-in when both are set |
| `PAYMENT_PROVIDER` | Yes | `"razorpay"` (falls back to mock checkout in non-production when keys are empty) |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Prod | Razorpay API credentials |
| `RAZORPAY_WEBHOOK_SECRET` | Prod | Secret to verify `x-razorpay-signature` on `/api/payments/razorpay/webhook` |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Prod | Public Razorpay key passed to browser checkout |
| `EMAIL_PROVIDER` | Yes | `"resend"`, `"smtp"`, or `"console"` |
| `EMAIL_FROM` | Yes | Sender address (`GES 2027 Secretariat <no-reply@ges2027.example>`) |
| `RESEND_API_KEY` | If `resend` | Resend API key |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD` | If `smtp` | Nodemailer SMTP credentials |
| `STORAGE_PROVIDER` | Yes | `"s3"`, `"vercel-blob"`, or `"local"` |
| `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_PUBLIC_BASE_URL` | If `s3` | S3 / Cloudflare R2 configuration |
| `BLOB_READ_WRITE_TOKEN` | If `vercel-blob` | Vercel Blob token |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` | Prod | Cloudflare Turnstile keys (bypassed in local dev if empty) |
| `NEXT_PUBLIC_ANALYTICS_PROVIDER` | Yes | `"internal"`, `"plausible"`, `"umami"`, or `"none"` |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`, `NEXT_PUBLIC_UMAMI_WEBSITE_ID`, `NEXT_PUBLIC_UMAMI_SCRIPT_URL` | Optional | External privacy-friendly analytics config |
| `ADMIN_EMAIL`, `ADMIN_NAME`, `ADMIN_PASSWORD` | Seed/CLI | Used by `prisma/seed.ts` and `prisma/create-admin.ts` |

---

## Scripts
- `npm run dev` — Start Next.js dev server
- `npm run build` — Production build
- `npm run start` — Start production server
- `npm run lint` — ESLint check
- `npm run typecheck` — TypeScript strict check
- `npm test` — Run Vitest unit tests
- `npm run test:e2e` — Run Playwright end-to-end & accessibility tests (`desktop-1280` & `mobile-360`)
- `npm run db:seed` — Seed placeholder content, dates, topics, fee tiers, and templates
- `npm run db:admin` — Create or promote a Super Admin user

---

## Deployment Guide (Vercel + Managed PostgreSQL)

1. **Provision Managed PostgreSQL** (Neon or Supabase):
   - Copy the pooled connection string (`?sslmode=require`) into Vercel's `DATABASE_URL` environment variable.
2. **Configure Storage & Email**:
   - Set `STORAGE_PROVIDER="vercel-blob"` (with `BLOB_READ_WRITE_TOKEN`) or `"s3"` (Cloudflare R2 credentials) because Vercel serverless functions have an ephemeral filesystem.
   - Set `EMAIL_PROVIDER="resend"` (with `RESEND_API_KEY`) or `"smtp"`.
3. **Configure Razorpay & Turnstile**:
   - Add `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`, and `RAZORPAY_WEBHOOK_SECRET`.
   - Point Razorpay Webhooks to `https://<your-domain>/api/payments/razorpay/webhook` for `payment.captured` and `payment.failed`.
   - Add Cloudflare Turnstile keys (`NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`).
4. **Migrate & Seed**:
   ```bash
   npx prisma db push
   npm run db:seed
   npm run db:admin -- admin@yourdomain.org StrongPass123! "Super Admin"
   ```
5. **Deploy to Vercel**:
   - Connect the repository to Vercel and deploy (`npm run build`).

---

## Daily Backups & Privacy Operations

- **Managed Postgres Point-in-Time Recovery (PITR)**: Enable automated daily snapshots + PITR in Neon or Supabase.
- **Automated `pg_dump` Cron Example** (retain 30 days in encrypted object storage):
  ```bash
  0 2 * * * pg_dump "$DATABASE_URL" --format=custom --no-owner | gzip > "/backups/ges2027-$(date +\%F).dump.gz"
  ```
- **Data Subject Requests**: Admins can export a participant's full JSON data record or permanently erase/anonymize their records from `/admin/privacy`.
