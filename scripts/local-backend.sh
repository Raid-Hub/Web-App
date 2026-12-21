#!/usr/bin/env bash
# Starts the real RaidHub API and its local dependencies, mints a local API key,
# and writes Web-App/.env.local so `bun run build` and `bun run start` work with no secrets.
# Needs: Docker running, bun, op (1Password CLI, optional) and the sibling checkouts ../API, ../Services.
#
# The API runs from origin/main in its own worktree (../API-local) so it does not depend on whatever
# branch another session has checked out in ../API.
#
# Bungie features (status banner, Destiny manifest, crawling real players) need a Bungie developer key.
# It is read from 1Password (personal account, vault RaidHub, item "Bungie Local API Key 1" (pair 1; pair 2 is "Bungie Local API Key 2"), field credential)
# or from $BUNGIE_API_KEY. Without a key the site still loads but shows a status error banner.
set -euo pipefail

WEB_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ROOT_DIR="$(cd "$WEB_DIR/.." && pwd)"
API_REPO="${RAIDHUB_API_REPO:-$ROOT_DIR/API}"
API_DIR="${RAIDHUB_API_DIR:-$ROOT_DIR/API-local}"
SERVICES_DIR="${RAIDHUB_SERVICES_DIR:-$ROOT_DIR/Services}"
INFRA_STACK="$ROOT_DIR/infra/dev-stack/up.sh"
S3_CONTAINER="raidhub-local-r2"
S3_PORT=4566
API_PORT=8000

docker info >/dev/null 2>&1 || { echo "Docker is not running (open -a Docker)"; exit 1; }
[ -d "$API_REPO/.git" ] || { echo "Missing API checkout at $API_REPO"; exit 1; }

# Postgres with real definitions. Prefer the shared dev stack from the infra repo when it is present.
if [ -x "$INFRA_STACK" ]; then
    "$INFRA_STACK"
else
    ( cd "$SERVICES_DIR"
      make env
      docker compose --env-file .env up -d postgres
      for _ in $(seq 1 30); do
          docker compose --env-file .env exec -T postgres pg_isready -U dev -d raidhub >/dev/null 2>&1 && break
          sleep 2
      done
      make migrate || echo "migrate reported errors (ClickHouse is not started by this script)"
      make seed )
fi

git -C "$API_REPO" fetch origin main -q
if [ -d "$API_DIR" ]; then
    git -C "$API_DIR" checkout -q --detach origin/main
else
    git -C "$API_REPO" worktree add -q --detach "$API_DIR" origin/main
fi
cd "$API_DIR"
bun install --frozen-lockfile >/dev/null

[ -f .env ] || cp example.env .env
PG_PASSWORD="$(cd "$SERVICES_DIR" && docker compose --env-file .env exec -T postgres printenv POSTGRES_PASSWORD)"
set_env() { perl -pi -e "s|^$1=.*|$1=$2|" .env; }
set_env POSTGRES_USER dev
set_env POSTGRES_WRITABLE_USER dev
set_env POSTGRES_PASSWORD "$PG_PASSWORD"
set_env POSTGRES_WRITABLE_PASSWORD "$PG_PASSWORD"
perl -pi -e 's|^R2_ACCESS_KEY=.*|R2_ACCESS_KEY_ID=localdev|; s|^R2_SECRET=.*|R2_SECRET_ACCESS_KEY=localdev-secret|' .env

BUNGIE_KEY="${BUNGIE_API_KEY:-$(op read "op://RaidHub/Bungie Local API Key 1/credential" --account my.1password.com 2>/dev/null || true)}"
if [ -n "$BUNGIE_KEY" ]; then
    set_env BUNGIE_API_KEY "\"$BUNGIE_KEY\""
else
    echo "warning: no Bungie API key found; Bungie-backed features will show errors"
fi
set_env R2_ENDPOINT "\"http://localhost:$S3_PORT\""
set_env R2_BUCKET '"raidhub-local"'

# The manifest route lists splash images from R2; an empty local S3 bucket is a valid answer.
if ! docker ps --format '{{.Names}}' | grep -qx "$S3_CONTAINER"; then
    docker rm -f "$S3_CONTAINER" >/dev/null 2>&1 || true
    docker run -d --name "$S3_CONTAINER" -p "$S3_PORT:4566" -e SERVICES=s3 \
        public.ecr.aws/localstack/localstack:4.6.0 >/dev/null
    for _ in $(seq 1 30); do
        curl -s "localhost:$S3_PORT/_localstack/health" | grep -q '"s3": "\(available\|running\)"' && break
        sleep 2
    done
    docker exec "$S3_CONTAINER" awslocal s3 mb s3://raidhub-local >/dev/null
fi

if [ ! -f api-keys.json ]; then
    printf '[{"description":"local dev key","origin":"*","key":"%s"}]\n' "$(uuidgen | tr 'A-Z' 'a-z')" > api-keys.json
fi
KEY="$(sed -n 's/.*"key": *"\([^"]*\)".*/\1/p' api-keys.json | head -1)"

lsof -ti ":$API_PORT" 2>/dev/null | xargs kill 2>/dev/null || true
sleep 1
(PROD=true nohup bun src/index.ts > "$API_DIR/.local-api.log" 2>&1 &)
for _ in $(seq 1 30); do
    curl -s -o /dev/null "localhost:$API_PORT/manifest" && break
    sleep 1
done

STATUS="$(curl -s -o /dev/null -w '%{http_code}' -H "x-api-key: $KEY" "localhost:$API_PORT/manifest")"
[ "$STATUS" = "200" ] || { echo "API /manifest returned $STATUS; see $API_DIR/.local-api.log"; exit 1; }

cat > "$WEB_DIR/.env.local" <<EOF
APP_ENV=local
RAIDHUB_API_URL=http://localhost:$API_PORT
RAIDHUB_API_KEY=$KEY
NEXTAUTH_SECRET=local-dev-secret
NEXTAUTH_URL=http://localhost:3000
EOF
if [ -n "$BUNGIE_KEY" ]; then
    printf 'BUNGIE_API_KEY=%s\n' "$BUNGIE_KEY" >> "$WEB_DIR/.env.local"
fi

echo "Local RaidHub API is up on :$API_PORT (from origin/main) and $WEB_DIR/.env.local is written."
