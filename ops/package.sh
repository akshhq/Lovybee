#!/usr/bin/env bash
# Run only on the matching Ubuntu build host, in a clean trusted checkout.
set -euo pipefail
umask 077
[[ $(uname -s) == Linux && $(node -p 'process.versions.node.split(".")[0]') == 24 ]]
git diff --quiet HEAD --
test -f .next/BUILD_ID
test -s .next/lovybee-http/index.html
test -z "$(git ls-files --others --exclude-standard)"
id=$(git rev-parse HEAD)
node ops/verify-release.mjs "$id" "${1:-}"
node scripts/scan-release.mjs
target="$PWD/lovybee-$id.tar.gz"
# Exclude build caches, traces, diagnostics and test responses. No credentials or .git.
tar --exclude=.next/cache --exclude=.next/trace --exclude=.next/trace-build \
    --exclude=.next/diagnostics --exclude=.next/types --exclude=.next/lovybee-http \
    --exclude=.next/dev --exclude='*.map' --exclude='.env*' \
    -czf "$target" package.json package-lock.json .nvmrc next.config.mjs ecosystem.config.cjs \
    scripts/port.cjs .next public ops/activate.sh ops/catalogue.mjs ops/verify-release.mjs
sha256sum "lovybee-$id.tar.gz" > "lovybee-$id.sha256"
# Exercise the exact archive after a production-only dependency install.
helper="$PWD/ops/lovybee-update.sh"
temp=$(mktemp -d)
trap 'rm -rf -- "$temp"' EXIT
tar -xzf "$target" --no-same-owner -C "$temp"
(
  cd "$temp"
  if [[ ${1:-} == release || ${1:-} == catalogue ]]; then
    [[ $(bash "$helper" verify "$id") == "$1" ]]
  fi
  npm ci --omit=dev --ignore-scripts --no-fund --no-audit
  port=$(node -e 'const s=require("net").createServer();s.listen(0,"127.0.0.1",()=>{console.log(s.address().port);s.close()})')
  PORT=$port node node_modules/next/dist/bin/next start --hostname 127.0.0.1 &
  pid=$!
  trap 'kill -TERM "$pid" 2>/dev/null || true; wait "$pid" || true' EXIT
  curl -fsS --retry 12 --retry-delay 1 --retry-connrefused "http://127.0.0.1:$port/api/health/" | grep -q '"status":"ok"'
  curl -fsS "http://127.0.0.1:$port/shop/" -o /dev/null
  node ops/verify-release.mjs "$id" "${1:-}" "$port"
)
