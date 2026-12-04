# Automated Forge deployment

Use a dedicated Forge site with repository mykholy/mavvix-egypt-hidden-wonders, branch main, deployment without Forge-managed release symlinks. Install Node 22.13+ and ensure the site user has git, npm, curl, flock, ss and tar. The script installs user-local PM2 if needed.

Set the Forge deployment script once:

```bash
cd "$FORGE_SITE_PATH"
git pull --ff-only origin main
bash deploy/forge.sh
```

Enable Forge Quick Deploy if desired. Upload your private .env file through Forge Environment before first deployment if you want the supplied credentials. If missing, the script generates credentials privately on the server; existing .env is never overwritten. Retrieve it only through authorized Forge/SSH access. Keep it outside Git.

The script builds a separate release, runs tests, pauses only this application, backs up SQLite and media, runs versioned seed, starts PM2, checks five routes, and attempts process rollback on failure. Build failure leaves the previous process running. Releases and backups are retained under ~/.ehw-deploy (configure disk retention and encrypted off-host backups separately). The process is saved; system reboot persistence requires Forge/administrator to enable PM2 startup once. No DNS, TLS, Nginx root configuration or Forge API changes are made by the unprivileged script. Use deploy/nginx-location.conf in the existing Forge server block and configure DNS/TLS once. The proposed domain/port are defaults, not verified. Do not run on a shared path or enable a second writer. Client prices and verified contacts are not invented.

For manual seed: npm run seed. For a future content release update the seed version intentionally. Existing edits and bookings are preserved; manual deletion after the version has been applied is respected. A first upgrade from an untracked older database may restore missing default seed records once. Existing .env values win unless the deploy environment explicitly overrides the application settings; avoid duplicate conflicting env vars. Use one PM2 app name and one persistent data directory per site.
