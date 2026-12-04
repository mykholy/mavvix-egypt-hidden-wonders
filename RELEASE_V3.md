# Release V3 — local verification
- 21 destinations, 21 suggested journeys, 18 bilingual journal articles, 9 FAQs, 34 local WebP files (22 scenes and 12 detail crops).
- Booking reference persisted in SQLite; old records receive a reference; search and status filtering in the admin.
- Mobile booking bar, pending state, quote checklist, responsive admin CSS and reduced-motion support.
- 8 unit tests passed; 20 existing app/lib/script source files parsed without syntax errors.
- GitHub Actions and Playwright tests authored. Production build and browser tests NOT executed locally: npm/GitHub DNS unavailable in the container. No deployment or real payment gateway. Client confirmation required before publishing operational claims.
