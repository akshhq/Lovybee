#!/usr/bin/env bash
# Run only on the matching Ubuntu build host, in a clean trusted checkout.
set -euo pipefail
umask 077
[[ $(uname -s) == Linux && $(node -p 'process.versions.node.split(".")[0]') == 24 ]]
git diff --quiet HEAD --
test -f .next/BUILD_ID
test -s .next/lovybee-http/index.html
test -z "$(git ls-files --others --exclude-standard)"
node --input-type=module <<'NODE'
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const metadata=JSON.parse(readFileSync(".next/lovybee-release.json","utf8"));
if(!["release","production"].includes(metadata.mode)
   || metadata.buildId!==readFileSync(".next/BUILD_ID","utf8").trim()
   || metadata.commit!==execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim())
  throw Error("Rebuild this commit with an approved non-staging mode");
NODE
node scripts/scan-release.mjs
id=$(git rev-parse HEAD)
target="$PWD/lovybee-$id.tar.gz"
# Exclude build caches, traces, diagnostics and test responses. No credentials or .git.
tar --exclude=.next/cache --exclude=.next/trace --exclude=.next/trace-build \
    --exclude=.next/diagnostics --exclude=.next/types --exclude=.next/lovybee-http \
    --exclude=.next/dev --exclude='*.map' --exclude='.env*' \
    -czf "$target" package.json package-lock.json .nvmrc next.config.mjs ecosystem.config.cjs \
    scripts/port.cjs .next public ops/activate.sh
sha256sum "lovybee-$id.tar.gz" > "lovybee-$id.sha256"
# Exercise the exact archive after a production-only dependency install.
temp=$(mktemp -d)
trap 'rm -rf -- "$temp"' EXIT
tar -xzf "$target" --no-same-owner -C "$temp"
(
  cd "$temp"
  npm ci --omit=dev --ignore-scripts --no-fund --no-audit
  port=$(node -e 'const s=require("net").createServer();s.listen(0,"127.0.0.1",()=>{console.log(s.address().port);s.close()})')
  PORT=$port node node_modules/next/dist/bin/next start --hostname 127.0.0.1 &
  pid=$!
  trap 'kill -TERM "$pid" 2>/dev/null || true; wait "$pid" || true' EXIT
  curl -fsS --retry 12 --retry-delay 1 --retry-connrefused "http://127.0.0.1:$port/api/health/" | grep -q '"status":"ok"'
  curl -fsS "http://127.0.0.1:$port/shop/" -o /dev/null
)
