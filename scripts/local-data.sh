#!/usr/bin/env bash
# Loads real raid data from Bungie into the local database so profile, PGCR and leaderboard
# routes render real content. Run scripts/local-backend.sh first.
#
# Finds a player by Bungie name, takes their most recent raid instances, and processes each with the
# Services process-single-pgcr tool (through a local Zeus gateway).
#
#   RAIDHUB_LOCAL_BUNGIE_NAME  Bungie name, e.g. Name#1234 (default: 1Password item field)
#   RAIDHUB_LOCAL_INSTANCES    how many recent raid instances to load (default 3)
#
# The tool exits with a panic after committing when RabbitMQ is not reachable; the data is already
# stored by then, so success is judged by the instance count in Postgres.
set -euo pipefail

WEB_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ROOT_DIR="$(cd "$WEB_DIR/.." && pwd)"
SERVICES_DIR="${RAIDHUB_SERVICES_DIR:-$ROOT_DIR/Services}"
COUNT="${RAIDHUB_LOCAL_INSTANCES:-3}"
BUNGIE="https://www.bungie.net/Platform"
OP_ITEM="op://RaidHub/Bungie Local API Key 1"

KEY="${BUNGIE_API_KEY:-$(op read "$OP_ITEM/credential" --account my.1password.com)}"
NAME="${RAIDHUB_LOCAL_BUNGIE_NAME:-$(op read "$OP_ITEM/local test bungie name" --account my.1password.com)}"
DISPLAY_NAME="${NAME%#*}"
DISPLAY_CODE="${NAME#*#}"

cd "$SERVICES_DIR"
make env >/dev/null
mkdir -p bin
go build -o bin/zeus ./apps/zeus
go build -o bin/process-single-pgcr ./tools/process-single-pgcr

set -a
# shellcheck disable=SC1091
. ./.env
set +a
export BUNGIE_API_KEY="$KEY"
export MISSED_PGCR_LOG_FILE_PATH="${TMPDIR:-/tmp}/raidhub-missed-pgcrs.log"
export ZEUS_METRICS_PORT=8092 METRICS_PORT=8093

if ! lsof -ti :7777 >/dev/null 2>&1; then
    (nohup ./bin/zeus --dev > "${TMPDIR:-/tmp}/raidhub-zeus.log" 2>&1 &)
    sleep 3
fi

bungie_get() { curl -fsS "$BUNGIE/$1" -H "X-API-Key: $KEY"; }

MEMBERSHIP="$(curl -fsS -X POST "$BUNGIE/Destiny2/SearchDestinyPlayerByBungieName/-1/" \
    -H "X-API-Key: $KEY" -H "Content-Type: application/json" \
    -d "{\"displayName\":\"$DISPLAY_NAME\",\"displayNameCode\":$DISPLAY_CODE}" |
    python3 -c "
import sys, json
r = json.load(sys.stdin)['Response']
primary = [m for m in r if m.get('crossSaveOverride') in (0, m['membershipType'])] or r
m = primary[0]
print(m['membershipType'], m['membershipId'])")"
TYPE="${MEMBERSHIP% *}"
ID="${MEMBERSHIP#* }"

CHARACTERS="$(bungie_get "Destiny2/$TYPE/Profile/$ID/?components=200" |
    python3 -c "import sys,json; print(' '.join(json.load(sys.stdin)['Response']['characters']['data']))")"

INSTANCES="$(for c in $CHARACTERS; do
    bungie_get "Destiny2/$TYPE/Account/$ID/Character/$c/Stats/Activities/?mode=4&count=$COUNT&page=0" |
        python3 -c "
import sys, json
for a in json.load(sys.stdin).get('Response', {}).get('activities') or []:
    print(a['period'], a['activityDetails']['instanceId'])"
done | sort -r | awk '!seen[$2]++ {print $2}' | head -n "$COUNT")"

for instance in $INSTANCES; do
    ./bin/process-single-pgcr "$instance" > "${TMPDIR:-/tmp}/raidhub-pgcr-$instance.log" 2>&1 || true
done

LOADED="$(docker compose --env-file .env exec -T postgres psql -U dev -d raidhub -tAc 'select count(*) from core.instance')"
echo "Loaded instances in local Postgres: $LOADED (requested $COUNT for $NAME, membership $ID)"
[ "$LOADED" -ge 1 ] || { echo "No instances loaded; see ${TMPDIR:-/tmp}/raidhub-pgcr-*.log"; exit 1; }
