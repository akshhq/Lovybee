#!/usr/bin/env bash
# Dedicated store user. The restic repository must be encrypted and off the VPS.
set -euo pipefail
umask 077
: "${WP_ROOT:?}" "${RESTIC_PASSWORD_FILE:?}" "${RESTIC_REPOSITORY:?}"
site=$(realpath -e "$WP_ROOT")
[[ $EUID -ne 0 && $site == "$HOME/htdocs/store.lovybee.com" && -O "$site" ]]
test -f "$site/wp-config.php"
exec 9>"$HOME/.lovybee-backup.lock"
flock -n 9
run=$(mktemp -d "$HOME/.lovybee-backup.XXXXXXXX")
trap 'rm -rf -- "$run"' EXIT
wp --path="$site" db export "$run/store.sql" --single-transaction --quick --skip-lock-tables --no-tablespaces
test -s "$run/store.sql"
cd "$run"
restic backup --tag lovybee-store --exclude "$site/wp-content/cache" --exclude "$site/wp-content/debug.log" store.sql "$site"
restic snapshots --tag lovybee-store --latest 1
