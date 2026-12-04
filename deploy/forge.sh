#!/usr/bin/env bash
set -Eeuo pipefail
umask 077
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
APP_NAME="${EHW_APP_NAME:-egypt-hidden-wonders}"
STATE="${EHW_STATE_DIR:-$HOME/.ehw-deploy}"
mkdir -p "$STATE/releases" "$STATE/backups"
chmod 700 "$STATE" "$STATE/releases" "$STATE/backups"
exec 9>"$STATE/deploy.lock"
flock -n 9 || { echo "Another deployment is running"; exit 1; }
node -e 'const [a,b]=process.versions.node.split(".").map(Number);if(a<22||(a===22&&b<13))process.exit(1)'
node scripts/bootstrap-env.mjs "$ROOT/.env"
# Parse environment as data, never source/eval a dotenv file.
DATA_DIR="$(node --env-file="$ROOT/.env" -p 'process.env.DATA_DIR')"
PORT="$(node --env-file="$ROOT/.env" -p 'process.env.EHW_PORT || 8014')"
export DATA_DIR EHW_PORT="$PORT" EHW_APP_NAME="$APP_NAME" NEXT_TELEMETRY_DISABLED=1
export BACKUP_ROOT="$STATE/backups"
mkdir -p "$DATA_DIR/media"
chmod 700 "$DATA_DIR" "$DATA_DIR/media"
if command -v pm2 >/dev/null 2>&1; then PM2="$(command -v pm2)"; elif [ -x "$STATE/tools/node_modules/.bin/pm2" ]; then PM2="$STATE/tools/node_modules/.bin/pm2"; else
 npm install --prefix "$STATE/tools" --no-audit --no-fund pm2
 PM2="$STATE/tools/node_modules/.bin/pm2"
fi
"$PM2" ping >/dev/null
PREVIOUS="$("$PM2" jlist | node -e 'let s="";process.stdin.on("data",x=>s+=x);process.stdin.on("end",()=>{const p=JSON.parse(s).find(x=>x.name===process.env.EHW_APP_NAME);if(p)process.stdout.write(p.pm2_env.pm_cwd||"")})')"
REV="$(git rev-parse --short=12 HEAD)"
RELEASE="$(mktemp -d "$STATE/releases/$REV-XXXXXX")"
git archive HEAD | tar -xf - -C "$RELEASE"
# Build with isolated storage; do not change customer data during build.
ln -s "$ROOT/.env" "$RELEASE/.env"
cd "$RELEASE"
if [ -f package-lock.json ]; then npm ci --include=dev --no-audit --no-fund; else npm install --include=dev --no-audit --no-fund; fi
npm test
DATA_DIR="$RELEASE/.build-storage" npm run build
rm -rf "$RELEASE/.build-storage"
# Existing application remains running until the new build has succeeded.
SWITCHED=0
rollback(){
 local code=$?
 trap - ERR
 if [ "$SWITCHED" = 1 ]; then
  "$PM2" delete "$APP_NAME" >/dev/null 2>&1 || true
  if [ -n "$PREVIOUS" ] && [ -d "$PREVIOUS" ]; then
   if [ -f "$PREVIOUS/ecosystem.config.cjs" ]; then
    "$PM2" start "$PREVIOUS/ecosystem.config.cjs" --only "$APP_NAME" || true
   else
    "$PM2" start npm --name "$APP_NAME" --cwd "$PREVIOUS" -- start --hostname 127.0.0.1 --port "$PORT" || true
   fi
   "$PM2" save || true
  fi
 fi
 echo "Deployment failed; previous process restart attempted if applicable. Existing storage was not restored or deleted." >&2
 exit "$code"
}
trap rollback ERR
if [ -n "$PREVIOUS" ]; then SWITCHED=1; "$PM2" stop "$APP_NAME"; fi
if ss -H -ltn "sport = :$PORT" | grep -q .; then echo "Port $PORT is already in use" >&2; false; fi
# Writes are paused while taking a consistent DB and media backup.
node scripts/backup.mjs
npm run seed
SWITCHED=1
if [ -n "$PREVIOUS" ]; then "$PM2" delete "$APP_NAME"; fi
"$PM2" start "$RELEASE/ecosystem.config.cjs" --only "$APP_NAME"
for route in zh en admin sitemap.xml robots.txt; do
 curl --fail --silent --show-error --retry 15 --retry-all-errors --retry-delay 2 --max-time 15 -o /dev/null "http://127.0.0.1:$PORT/$route"
done
"$PM2" save
trap - ERR
printf 'Deployment successful: %s (port %s)\n' "$REV" "$PORT"
