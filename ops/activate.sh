#!/usr/bin/env bash
# Controls only this site's PM2 instance. Run as the dedicated, non-root Node site user.
set -euo pipefail
umask 077
: "${LB_ROOT:?Set LB_ROOT outside htdocs}" "${PORT:?Use the CloudPanel app port}"
root=$(realpath -e "$LB_ROOT")
[[ $EUID -ne 0 && $root == "$HOME/"* && $root != "$HOME/htdocs"* && -O "$root" ]]
export PM2_HOME="$root/pm2" NEXT_TELEMETRY_DISABLED=1
exec 9>"$root/activate.lock"
flock -n 9
id=${1:?Pass a prepared release directory name}
[[ $id =~ ^[a-f0-9]{40}$ ]]
release=$(realpath -e "$root/releases/$id")
[[ $release == "$root/releases/$id" && -O "$release" ]]
test -s "$release/.next/BUILD_ID"
node - "$release" "$id" <<'NODE'
const fs=require("node:fs");
const next=process.argv[2]+"/.next/";
const meta=JSON.parse(fs.readFileSync(next+"lovybee-release.json","utf8"));
if(!["release","production"].includes(meta.mode)||meta.commit!==process.argv[3]
   ||meta.buildId!==fs.readFileSync(next+"BUILD_ID","utf8").trim())process.exit(1);
NODE
test -f "$release/node_modules/next/dist/bin/next"
node "$release/scripts/port.cjs"
old=""
if [[ -L $root/current ]]; then
  old=$(realpath -e "$root/current")
  [[ $old == "$root/releases/"* && -f "$old/ecosystem.config.cjs" ]]
fi
start_release(){
  local dir=$1
  if pm2 describe lovybee >/dev/null 2>&1; then pm2 delete lovybee || return 1; fi
  pm2 start "$dir/ecosystem.config.cjs" --only lovybee || return 1
  for attempt in {1..30}; do
    if curl -fs --max-time 2 "http://127.0.0.1:$PORT/api/health/" | grep -q '"status":"ok"' &&
       curl -fs --max-time 5 "http://127.0.0.1:$PORT/shop/" -o /dev/null; then
      ln -s "$dir" "$root/.current-$$" && mv -Tf "$root/.current-$$" "$root/current" || return 1
      pm2 save || return 1
      return 0
    fi
    sleep 1
  done
  return 1
}
if ! start_release "$release"; then
  echo "Activation failed. Reverting this site only." >&2
  if [[ -n $old ]]; then start_release "$old" || echo "Rollback failed. Check the site process." >&2
  else pm2 delete lovybee || true; fi
  exit 1
fi
