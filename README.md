# CertifyNow

> Upload a PDF certificate, drag some dynamic fields onto it, drop in a list of recipients, and send them all out without losing your mind in Canva at 2 AM.

I originally built this just to distribute certificates after college events for my student club — one of those "surely this will be a quick weekend script" ideas. Somehow, it turned into a lot more than that. It's an older side project of mine that actually works surprisingly well for what's already built, while still having plenty of room to grow. Think of it as *"pretty solid v0.5 energy."*

---

## What it does (for real, right now)

- **Design Templates** — Upload a PDF certificate background (stored in Supabase Storage), preview it on a [Fabric.js](https://fabricjs.com/) canvas, and place dynamic text fields wherever you want.
- **Email Templates** — Write reusable email subjects and bodies with dynamic placeholders for your certificate drops.
- **Event Templates** — Bundle a design template and an email template together into a single reusable blueprint for an event.
- **Issue & Send in Bulk** — Pick an event template, add recipients, preview the generated certificate, render PDFs with `pdf-lib` + custom fonts (`Open Sans`, `Poppins`, `Roboto` via `@pdf-lib/fontkit`), and send them out via **your own SMTP** (configured per user in Settings via `nodemailer`).
- **Dashboard** — Tracks total events, issued certificates, unique recipients, delivery health (sent / generated / failed), top active events, and recent activity.
- **Auth** — Email/password and Google OAuth via Supabase Auth, synced into Postgres with Prisma.

---

## The stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19
- **Styling:** Tailwind CSS v4, `lucide-react`
- **Database:** PostgreSQL (Supabase) + Prisma 5
- **Auth & Storage:** Supabase Auth (`@supabase/ssr`) & Supabase Storage
- **PDF & Canvas:** `fabric`, `pdfjs-dist`, `pdf-lib`, `@pdf-lib/fontkit`
- **Email:** `nodemailer` (per-user SMTP stored in the DB)
- **Validation & HTTP:** `zod`, `axios` (with `axios-retry`)

---

## Getting it running locally

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment variables

Copy `.env.example` to **`.env`** (Prisma CLI reads `.env` by default, and Next.js reads it too — avoids the classic "why can't Prisma find my variable" headache):

```bash
cp .env.example .env
```

Fill in the required values:

- `NEXT_PUBLIC_SUPABASE_URL` — your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — your Supabase anon/publishable key
- `DATABASE_URL` — Supabase **Transaction Pooler** URL (port `6543`) **with `?pgbouncer=true`**
- `DIRECT_URL` — Supabase **Direct Connection** URL (port `5432`, **without** `pgbouncer=true`)

`NEXT_PUBLIC_API_URL` is optional and defaults to same-origin (`''`).

### 3. Push the Prisma schema & generate client

```bash
npx prisma generate
npx prisma db push
```

*(If you're setting up a fresh Supabase project, you'll also want to check `supabase/storage-rls.sql` for storage bucket policies.)*

### 4. Configure Google OAuth redirects (if using Google login)

In **Supabase Dashboard → Authentication → URL Configuration → Redirect URLs**, add:

```text
http://localhost:3000/callback
```

Otherwise Supabase will politely ignore `redirectTo` and bounce you back to whatever is set as the **Site URL**. (And yes, the route really is `/callback` — the `(auth)` folder is a Next.js route group, so it doesn't show up in the URL.)

### 5. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Honest notes & things that could be better

Because nobody likes a README that pretends a side project is a Fortune 500 SaaS:

- **SMTP passwords are stored in the database** per user in `EmailSettings`. For anything beyond personal/trusted use, encrypting those at rest should be high on the list.
- **No background job queue yet** — bulk sending happens inside the API request lifecycle, which is fine for small batches but will eventually bump into timeouts on larger ones.
- **PDF template edge cases** — single-page PDF enforcement and cleaning up old preview images from the storage bucket when templates change are still on the todo list.
- **Testing & polish** — there's no automated test suite yet, error handling can be tighter in places, and some UI flows could use another pass.

---

## Scripts

```bash
npm run dev    # Start Next.js dev server
npm run build  # Run prisma generate && next build
npm run start  # Start production server
npm run lint   # Run ESLint
```

---

## Project layout (the short version)

```text
prisma/schema.prisma          # Database models (User, EmailSettings, DesignTemplate, DocTemplate, IssuedDoc, EmailTemplate)
public/fonts/                 # Bundled fonts used for PDF generation
supabase/storage-rls.sql      # Storage bucket RLS policies
src/app/(auth)/               # Login, signup, and /callback OAuth handler
src/app/(app)/                # Authenticated app (dashboard, templates, issued-docs, settings)
src/app/api/                  # REST API routes
src/components/               # Canvas editor, previews, modals, wizards, sidebar
src/lib/                      # Prisma client, Axios instance, Supabase storage helper
src/utils/                    # Supabase SSR helpers, PDF generator, date helpers
```
