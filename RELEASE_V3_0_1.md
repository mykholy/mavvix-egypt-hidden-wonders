# V3.0.1 — pre-deployment review

- Aligned build output with `next start` for a single-server deployment.
- Hardened inquiry and slug validation against malformed types.
- Made inquiry reference migration transactional to avoid concurrent schema changes.
- Added malformed input regression test: 9/9 local tests passed.
- Parsed 24 JS/JSX/MJS files with zero syntax diagnostics.
- GitHub run 47361618413 failed at source-presence check (missing package.json); later steps skipped.
- Local dependency install blocked by DNS and empty npm cache; build and browser checks remain unverified.
- Before launch: import source, install dependencies, commit lockfile, pass CI, set HTTPS SITE_URL and production secrets, persistent DATA_DIR, backup/restore, verify actual client contact details and tour terms.
