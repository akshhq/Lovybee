#!/usr/bin/env bash
# Manual, catalogue-only LovyBee updates. No arguments = read-only check.
set -euo pipefail
umask 077
stop() { printf 'Stopped: %s\n' "$*" >&2; exit 1; }
# Read-only identity check. Also exercised against the unpacked archive in CI.
release_mode() {
  node - "$1" "$2" <<'NODE'
const fs = require("node:fs");
const assert = require("node:assert/strict");
const [dir, id] = process.argv.slice(2);
const read = name => fs.readFileSync(dir + "/.next/" + name, "utf8").trim();
const m = JSON.parse(read("lovybee-release.json"));
const {env} = JSON.parse(read("required-server-files.json")).config;
assert.match(id, /^[a-f0-9]{40}$/);
assert.equal(m.commit, id);
assert.ok(m.buildId && m.buildId === read("BUILD_ID"));
assert.ok(m.mode === "release" || m.mode === "catalogue");
assert.equal(m.handoff, false);
assert.equal(m.indexing, m.mode === "catalogue");
assert.equal(env.LOVYBEE_HANDOFF, "0");
assert.equal(env.LOVYBEE_INDEXING, m.indexing ? "1" : "0");
assert.equal(env.LOVYBEE_DISCOVERY, "");
assert.equal(env.LOVYBEE_CONTACT, "");
console.log(m.mode);
NODE
}
action=${1:-check}
if [[ $action == verify ]]; then
  release_mode "$PWD" "${2:?Pass the expected full commit ID}"
  exit 0
fi
case "$action" in check|install|rollback) ;; *) stop "Choose check, install or rollback.";; esac
[[ $(id -un) == lovybee && $HOME == /home/lovybee && $EUID -ne 0 ]] ||
  stop "Use the lovybee site user's login shell."
export LB_ROOT="$HOME/lovybee"
export PM2_HOME="$LB_ROOT/pm2"
export PATH="$LB_ROOT/shared/tools/node_modules/.bin:$PATH"
export NEXT_TELEMETRY_DISABLED=1
for dir in "$LB_ROOT" "$LB_ROOT"/{incoming,shared,pm2,releases}; do
  [[ -d $dir && -O $dir && $(realpath -e "$dir") == "$dir" ]] || stop "Check directory $dir."
done
[[ -L $LB_ROOT/current ]] || stop "current must be the existing release link. Do not overwrite it."
old=$(realpath -e "$LB_ROOT/current") || stop "Missing current target."
[[ $old == "$LB_ROOT/releases/"* && -O $old && -f $old/ecosystem.config.cjs && -s $old/.next/BUILD_ID ]] ||
  stop "Unexpected current release layout."
[[ $(node -p 'process.versions.node.split(".")[0]') == 24 ]] || stop "Use Node 24."
[[ -x $LB_ROOT/shared/tools/node_modules/.bin/pm2 ]] || stop "Site PM2 installation differs from the guide."
runtime="$LB_ROOT/shared/runtime.env"
[[ -f $runtime && ! -L $runtime && -O $runtime ]] || stop "Check shared/runtime.env."
line=$(grep -E '^export PORT=[1-9][0-9]{3,4}$' "$runtime") || stop "Missing saved app port."
[[ $line =~ ^export\ PORT=([1-9][0-9]{3,4})$ ]] || stop "Ambiguous port."
export PORT="${BASH_REMATCH[1]}"
# Optional non-secret contact flag, parsed rather than sourcing arbitrary code.
export LB_CONTACT_ENABLED=no
if grep -q '^export LB_CONTACT_ENABLED=' "$runtime"; then
  contact=$(grep -E '^export LB_CONTACT_ENABLED=(yes|no)$' "$runtime") || stop "Invalid contact flag."
  [[ $contact =~ ^export\ LB_CONTACT_ENABLED=(yes|no)$ ]] || stop "Ambiguous contact flag."
  export LB_CONTACT_ENABLED="${BASH_REMATCH[1]}"
fi
(( PORT >= 1024 && PORT <= 65535 )) || stop "Invalid port."
check_worker() {
  local expected=$1 daemon pid mode
  mode=$(release_mode "$expected" "${expected##*/}") || stop "Unexpected running build."
  daemon=$(cat "$PM2_HOME/pm2.pid") || stop "Private PM2 daemon not found."
  [[ $daemon =~ ^[1-9][0-9]*$ && -O /proc/$daemon ]] || stop "Check PM2 status."
  local workers=("$PM2_HOME"/pids/lovybee-*.pid)
  [[ ${#workers[@]} == 1 && -f ${workers[0]} ]] || stop "Expected one LovyBee process."
  pid=$(cat "${workers[0]}")
  [[ $pid =~ ^[1-9][0-9]*$ && -O /proc/$pid && $(realpath -e "/proc/$pid/cwd") == "$expected" ]] ||
    stop "Running app and current link disagree."
  ss -H -ltnp "sport = :$PORT" | awk -v addr="127.0.0.1:$PORT" -v owner="pid=$pid," \
    '$4==addr && index($0,owner){ok=1} END{exit !(NR==1 && ok)}' ||
    stop "Port is not owned exclusively by the expected local worker."
  curl --noproxy '*' -fsS --max-time 8 "http://127.0.0.1:$PORT/api/health/" | grep -q '"status":"ok"' ||
    stop "Health check failed."
  if [[ $mode == catalogue ]]; then
    (cd "$expected" && node ops/verify-release.mjs "${expected##*/}" "$mode" "$PORT") ||
      stop "Catalogue search or privacy checks failed."
  else
    curl --noproxy '*' -fsSI --max-time 8 "http://127.0.0.1:$PORT/" | grep -qi '^x-robots-tag:.*noindex' ||
      stop "Closed release lacks noindex."
  fi
  printf 'Mode: %s (checkout disabled)\n' "$mode"
}
check_worker "$old"
printf 'Current release: %s\nApp Port: %s\nSite checks passed.\n' "$old" "$PORT"
if [[ $action == check ]]; then exit 0; fi
[[ -t 0 ]] || stop "Run interactively in the site terminal."
exec 8>"$LB_ROOT/shared/update.lock"
flock -n 8 || stop "Update already in progress."
if [[ $action == install ]]; then
  read -r -p 'Paste the full line from the verified .sha256 file: ' digest archive extra
  [[ $digest =~ ^[0-9a-f]{64}$ && $archive =~ ^lovybee-([0-9a-f]{40})\.tar\.gz$ && -z $extra ]] ||
    stop "Use the checksum and original filename on one line."
  sha=${BASH_REMATCH[1]}
  cd "$LB_ROOT/incoming"
  [[ -f $archive && -O $archive && ! -L $archive ]] || stop "Original archive missing from incoming."
  printf '%s  %s\n' "$digest" "$archive" | sha256sum -c - || stop "Checksum mismatch."
else
  read -r -p 'Previous reviewed release ID (40 characters): ' sha
  [[ $sha =~ ^[a-f0-9]{40}$ ]] || stop "Invalid release ID."
fi
dest="$LB_ROOT/releases/$sha"
[[ $old != "$dest" ]] || stop "Already running this release."
if [[ $action == install ]]; then
  mkdir -m 700 "$dest" || stop "Release already exists. Never overwrite it."
  tar --no-same-owner --no-same-permissions -xzf "$archive" -C "$dest"
fi
[[ -d $dest && -O $dest && $(realpath -e "$dest") == "$dest" ]] || stop "Invalid destination."
cd "$dest"
mode=$(release_mode "$dest" "$sha") || stop "Require a matching offline release with checkout disabled."
if [[ $mode == catalogue || -f ops/verify-release.mjs ]]; then
  node ops/verify-release.mjs "$sha" "$mode" || stop "Release validation failed."
fi
if [[ $action == install ]]; then
  npm ci --omit=dev --ignore-scripts --no-fund --no-audit
fi
node scripts/port.cjs
[[ -f ops/activate.sh && -f node_modules/next/dist/bin/next ]] || stop "Incomplete release."
printf 'Ready: %s\nPrevious: %s\n' "$sha" "${old##*/}"
confirmation=ACTIVATE
if [[ $mode == catalogue ]]; then
  echo "Catalogue search enabled. Checkout and payments disabled."
  confirmation="ACTIVATE INDEXING"
else
  echo "Indexing, checkout and payments disabled."
fi
read -r -p "Type $confirmation to switch the live frontend (brief interruption): " answer
[[ $answer == "$confirmation" ]] || stop "Current version unchanged."
[[ $(realpath -e "$LB_ROOT/current") == "$old" ]] || stop "Current version changed."
check_worker "$old"
LB_EXPECTED_MODE="$mode" bash ops/activate.sh "$sha" || stop "Activation failed. Verify the previous release and health immediately."
[[ $(realpath -e "$LB_ROOT/current") == "$dest" ]] || stop "Check current link."
check_worker "$dest"
printf 'Active: %s\nVerify https://lovybee.com/ and /shop/ now.\n' "$sha"
