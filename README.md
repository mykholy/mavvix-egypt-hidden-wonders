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
Visit `http://localhost:3000/zh`, `/en`, and `/admin`. There is no default usable password. Set both secrets before logging in. The database initializes idempotently on first use. `npm run seed` now loads `.env` and applies versioned additive content.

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

## Verified release candidate (2026-12-04)

Application commit [597578f](https://github.com/mykholy/mavvix-egypt-hidden-wonders/commit/597578fcaf9479fc508685dc60e26f3baeedb482) passed [GitHub Actions run 47371701024](https://github.com/mykholy/mavvix-egypt-hidden-wonders/actions/runs/47371701024). Results: 9 SQLite tests passed; Next.js 16.5.0 production build passed; 17 browser tests passed, 9 duplicate visual suites intentionally skipped. The booking flow verifies inquiry creation, reference lookup, authenticated status/notes changes, persistence after reload, and protection after logout. Both locales and 1440/768/375 px screenshots were captured. The CI artifacts contain synthetic inquiry data only. The run produced 78 full-page and 78 viewport screenshots.

Remaining: dependency lockfile generation and audit on the target host, client content approval, native Taiwanese language review, host configuration and actual HTTPS acceptance. Build emits a nonfatal dynamic filesystem tracing warning. Passing CI is not proof of deployment or a comprehensive security audit.

## Upgrade from V1
Back up the existing SQLite database and media. Deploy the new source while retaining the same persistent DATA_DIR. Run `npm run upgrade:content` with DATA_DIR exported. This inserts missing seeded records and fills only absent gallery/planning/related destination fields; it does not overwrite existing prices, edited copy or inquiries. Re-running it is idempotent. The new editorial text for the original records is used on fresh databases; for existing ones, edit copy through Studio if desired.

The v2 gallery page derives its photos from published content, and each detail page uses an interactive carousel and linked related content. The UI layout and some navigation/CTA strings are code-defined.

## V3 quality checks
Run `npm run upgrade:content` after backing up an existing SQLite database. Inquiry references are added on initialization. For browser tests, set the environment as in `.github/workflows/quality.yml`, install `@playwright/test@1.56.1` without saving, install Chromium, run `npm run build`, then `npx playwright test --config=playwright.config.mjs`. The workflow checks both desktop and mobile; it is not evidence of a passing browser run until GitHub Actions completes.

## Automated Forge deployment

See [deploy/README.md](deploy/README.md) and `deploy/forge.sh` for the automated release flow. The following historical runbook explains host prerequisites.

## Forge deployment runbook

Use a dedicated Node site on a single server. The proposed hostname is `egypt-hidden-wonders.mavvix.com`; use it only after DNS and Forge site setup. Pick an unused loopback port for this site, not a port already used by another project. Run as the site's unprivileged account (normally forge).

1. Clone this repository into the site directory. Use Node 22 LTS and npm. Install the repository's dependencies, run tests and build, and generate and commit a reviewed package-lock.json before using npm ci for subsequent releases. Never commit secrets, database files or customer media.
2. Create an external persistent DATA_DIR owned by the site user, mode 700 (for example /home/forge/ehw-storage). Create the production .env from .env.example, mode 600. Set a unique password (at least 12 characters), a cryptographically random SESSION_SECRET (at least 32 characters; openssl rand -hex 32), actual HTTPS SITE_URL, and absolute DATA_DIR. Do not reuse CI credentials.
3. For a fresh site, first start initializes the database. For an existing site, take a backup and export DATA_DIR explicitly before npm run upgrade:content. Never replace the existing database with seeded files.
4. Start one PM2 instance from the site directory: `pm2 start npm --name ehw -- start -- --hostname 127.0.0.1 --port YOUR_UNUSED_PORT`. Configure Nginx proxy_pass to that loopback port; forward Host and X-Forwarded-Proto and overwrite X-Forwarded-For at the trusted edge. Install TLS. Use pm2 save and configure startup for the correct user if not already configured. On subsequent deployment stop this site's process before modifying its build in place, then restart it after a successful build. Plan a maintenance window; do not restart unrelated sites.
5. Smoke test the HTTPS /zh, /en, /admin, /sitemap.xml, /robots.txt and local images. Verify that the admin is inaccessible without authentication, create a synthetic inquiry, change its status, reload and verify persistence, remove the synthetic inquiry through an authorized maintenance procedure, and verify the site's real contact channels. Check PM2 and Nginx logs.

### Backup and rollback

Install sqlite3 CLI if unavailable. As the site account, set DATA_DIR to its actual absolute persistent directory and BACKUP_ROOT to a private directory outside the web root. For a coordinated database and media backup, stop only the ehw process briefly (or otherwise prevent writes), then run:

```bash
set -euo pipefail
umask 077
: "${DATA_DIR:?Set absolute persistent DATA_DIR}"
: "${BACKUP_ROOT:?Set private backup directory}"
test -f "$DATA_DIR/site.sqlite"
test -d "$DATA_DIR/media"
mkdir -p "$BACKUP_ROOT"
backup=$(mktemp -d "$BACKUP_ROOT/ehw-$(date -u +%Y%m%dT%H%M%SZ)-XXXXXX")
sqlite3 "$DATA_DIR/site.sqlite" ".backup '$backup/site.sqlite'"
test "$(sqlite3 "$backup/site.sqlite" 'PRAGMA integrity_check;')" = ok
cp -a "$DATA_DIR/media" "$backup/media"
printf 'Backup verified: %s\n' "$backup"
```

Resume the site after the backup. Keep encrypted off-host copies and test restores; arrange daily backup scheduling and retention on the actual host. For rollback, deploy the prior tested Git revision and restore the matching database/media only if necessary and authorized, with the process stopped and a fresh backup of the current data first. Never discard newer inquiries without explicit reconciliation.

### Launch acceptance

- Confirm domain ownership, HTTPS, DNS, actual contact information, licensing/terms and approved offerings.
- Verify native Taiwanese copy, real itinerary availability and optional pricing, and label AI visuals as illustrative.
- Configure monitoring, backup retention and restore testing. Protect credentials and rotate them if exposed.
- No online payments, multi-role administration, or verified customer testimonials are claimed.
- The source repository is public as last observed; review visibility and permissions before client handover.
