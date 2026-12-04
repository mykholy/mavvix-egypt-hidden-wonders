# Release acceptance checklist

Completed locally:
- [x] Node SQLite runtime available.
- [x] Seven automated SQLite / validation tests pass.
- [x] Source syntax parse passes (JS/JSX/MJS).
- [x] Thirty locally bundled WebP image assets (18 scenes, 12 crop variants).
- [x] Official tourism source links stored with destination content.
- [x] All gallery file references and related destination slugs checked.
- [x] Tested non-destructive content upgrade and re-run idempotency.
- [x] Public gallery derives 30 distinct asset paths from fresh seeded content.
- [x] Parsed 18 JS/JSX/MJS files, no syntax errors.

Before public launch:
- [ ] Install dependencies; run npm audit and resolve advisories.
- [ ] Run npm run build and start with production environment variables.
- [ ] Check both language routes, sitemap, canonical hostname and page metadata.
- [ ] Check public and admin layouts at 375, 768 and 1280+ px, keyboard interaction and contrast.
- [ ] Submit a valid inquiry; verify admin counts, status and notes; check invalid, spam and duplicate submission handling.
- [ ] Verify login, invalid login, logout, expired sessions and rejection of unauthenticated mutations.
- [ ] Exercise all CRUD, publication toggle, media uploads, logo, hero, section ordering, and persisted changes after restart.
- [ ] Verify no real contact records are leaked to public routes; review operational privacy deletion process.
- [ ] Verify persistent DB/media, backup, restore, HTTPS, reverse proxy and secrets.
- [ ] Obtain brand/logo, contact information, legal details, actual tour programs, pricing and availability approval from client; validate Traditional Chinese copy with native editor.
