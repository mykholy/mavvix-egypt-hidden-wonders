# Egypt Hidden Wonders — Mavvix Software

A Next.js 16 / React 19 application with persistent SQLite, Traditional Chinese (Taiwan) and English public routes, and an English administration studio. No live payments or invented reviews.

## Quick start
Requires Node.js 22.13+ (22.16+ recommended), npm, a writable persistent directory and internet access for installing dependencies.

```bash
npm install
cp .env.example .env
# Replace ADMIN_PASSWORD (at least 12 characters) and SESSION_SECRET (at least 32 characters).
# Generate secrets: openssl rand -hex 32
# Set SITE_URL to your actual HTTPS domain in production.
npm run seed
npm test
npm run dev
```
Visit `http://localhost:3000/zh`, `/en`, and `/admin`. There is no default usable password. Set both secrets before logging in. The database initializes idempotently on first use. `npm run seed` uses the default `storage` directory unless DATA_DIR is exported; Next.js automatically loads `.env` but the standalone seed script does not. To use a custom path, export DATA_DIR before seed or let Next.js initialize it.

## Production deployment (single Linux server)

```bash
npm install
npm test
npm run build
npm run start -- --hostname 127.0.0.1 --port 3000
```
Use a persistent `DATA_DIR` outside ephemeral release directories, HTTPS reverse proxy, supervised Node process, and a restricted application service account. Configure forwarded headers only from a trusted reverse proxy and do not expose the Node port directly. Back up the SQLite database using a consistent SQLite backup or VACUUM INTO (not a live copy of only the main file in WAL mode); also back up `DATA_DIR/media`. Retain and test restores. Use a single writer deployment rather than multiple distributed instances sharing SQLite over a network filesystem. The default build uses standard Next.js server output and `npm run start`; keep `public` and `.next` alongside the application. No dependency lockfile is included because registry access was blocked; run npm install on the target server, review npm audit and commit the resulting lockfile before release.

## Public website
- `/zh`, `/en`: localized landing page, search, editorial destination cards, suggested journeys, custom request CTA, journal, FAQs.
- `/[lang]/tours`, `/[lang]/tours/[slug]`: filters and itinerary, configurable quote or price.
- `/[lang]/destinations`, `/[lang]/destinations/[slug]`: sourced facts.
- `/[lang]/journal`, `/[lang]/journal/[slug]`: practical editorial content.
- `/[lang]/about`, `/[lang]/contact`, `/[lang]/custom`, `/[lang]/faq`, `/[lang]/gallery`, `/[lang]/privacy`.
- Inquiry form persists requests with date, group size, contact, language, selected journey and message. Success is not a reservation confirmation. Includes consent checkbox, validation, honeypot and basic rate limits.
- Per-page metadata, bilingual alternate links, sitemap and robots.

## Admin studio
- Overview: live database counts and inquiry status pipeline (initially zero inquiries).
- Inquiries: view contact details, status, notes and email link.
- CRUD: journeys, destinations, journal, FAQs. Localized titles and copy, cover images, gallery photo selection, planning notes, related destination slugs, publication toggle, duration, itinerary, price and currency.
- Media library: upload JPEG/PNG/WebP up to 5 MB; store in persistent storage; select images in editors.
- Settings: brand, logo, accent, Instagram/LINE/WhatsApp/email, hero and its bilingual copy, about section and image, custom trip copy and image, privacy copy, footer, homepage section titles, visibility and ordering.
- Auth: environment credentials, signed expiring HttpOnly cookie, secure flag on HTTPS, server-side authorization on mutating actions, rate limits. One administrator; no multi-role accounts, audit trail, password reset or MFA. Deploy only after security and end-to-end review.

## Design
Direction: Nile Editorial / warm ivory #FAF9F6, deep ink #152D29, muted surfaces #F0EEE8, Nile green #145B52. Plus Jakarta Sans / Inter / Noto Sans TC, fallback system fonts. Remote fonts require internet. Native CSS implements the responsive grid, Bento cards, 4/8px spacing rhythm, 44px touch targets, focus states, reduced motion and sticky nav; Lucide icons, no emoji icons. Not Tailwind/shadcn. Site copy uses Traditional Chinese, not Arabic; no RTL language is currently in scope. Homepage section composition and some UI strings remain in code; editable content and controls listed above are implemented. The brand mark is an original provisional mark, not a client-supplied logo.

## Content and publication checklist
Twenty-one destinations, twenty-one suggested routes, eighteen articles and nine FAQs are seeded. Destination factual descriptions are based on Egyptian official tourism/antiquities sources in `CONTENT_SOURCES.md`. Itineraries are editorial suggestions, not confirmed client inventory. Prices are unset. Instagram was provided by the client; no verified LINE ID, WhatsApp, email, licenses, availability, guides, actual reviews, transport or inclusion details were provided. Set verified contacts, approvals, tour pricing, terms, privacy retention/deletion procedures and company registration details before launch. Traditional Chinese copy should be reviewed by a native Taiwanese editor. AI-generated visualizations are marked as illustrative rather than documentary photos. The `public/images` directory contains 34 WebP assets: 22 independently depicted AI scenes and 12 editorial detail crops of the second contact sheet. These are not 34 distinct independently generated scenes. See `lib/media-manifest.json`. No fabricated customer accounts, metrics, reviews or bookings are seeded.

## Verification performed here (V3.0.1)
`npm test`: 9/9 pass using real local SQLite. Syntax parser inspected 24 JS/JSX/MJS files with zero parse diagnostics. npm registry DNS is unavailable and offline installation fails with ENOTCACHED; no production build or browser integration test was performed. The GitHub workflow on the initial repository failed at the source-presence gate, before dependency installation. Import this source before running the workflow. Treat this as source delivery requiring on-server acceptance testing, not a verified live production release.

## Upgrade from V1
Back up the existing SQLite database and media. Deploy the new source while retaining the same persistent DATA_DIR. Run `npm run upgrade:content` with DATA_DIR exported. This inserts missing seeded records and fills only absent gallery/planning/related destination fields; it does not overwrite existing prices, edited copy or inquiries. Re-running it is idempotent. The new editorial text for the original records is used on fresh databases; for existing ones, edit copy through Studio if desired.

The v2 gallery page derives its photos from published content, and each detail page uses an interactive carousel and linked related content. The UI layout and some navigation/CTA strings are code-defined.

## V3 quality checks
Run `npm run upgrade:content` after backing up an existing SQLite database. Inquiry references are added on initialization. For browser tests, set the environment as in `.github/workflows/quality.yml`, install `@playwright/test@1.56.1` without saving, install Chromium, run `npm run build`, then `npx playwright test --config=playwright.config.mjs`. The workflow checks both desktop and mobile; it is not evidence of a passing browser run until GitHub Actions completes.
