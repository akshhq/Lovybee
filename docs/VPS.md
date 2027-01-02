# LovyBee operator guide for Ubuntu 24.04 and CloudPanel

For an existing installation use [the release procedure](#2-obtain-a-reviewed-release). Skip initial provisioning. Catalogue discovery and live commerce require separate decisions. Confirm the WooCommerce scope, billing, maintenance and recovery responsibilities before commercial activation.

## 1. Access, capacity and isolation

Only the local verification commands in the [README](../README.md) are needed now. After approval, have the panel administrator review existing sites, traffic peaks, database load and backup schedules. Take a recoverable backup before any change. Use site-scoped accounts with MFA, SSH keys and an admin VPN or approved IP restrictions. No routine root login, global NGINX edits, server-wide package upgrades, firewall changes or changes to other sites.

```sh
id
nproc
free -h
df -h "$HOME"
df -i "$HOME"
uptime
ss -ltn
```

On this 3-core, 12 GB, 115 GB shared host, prefer the off-host release below. Budget one storefront worker, start at 640 MiB V8 old-space and 900 MiB PM2 restart threshold. These are safeguards, not hard RSS quotas. Leave headroom for other sites and PHP. Start with site-only PHP memory 256 MiB, reviewed PHP-FPM limits and low concurrency. Ask the administrator to check isolation under load. Never tune shared MySQL to suit LovyBee. Stop if headroom, tenant isolation or recovery cannot be demonstrated.

In [CloudPanel Add Site](https://www.cloudpanel.io/docs/v2/frontend-area/add-site/) create the following.

1. **Node.js Site** — `lovybee.com`, latest patched [Node 24 LTS](https://nodejs.org/en/about/previous-releases), a dedicated Linux user and an unused unprivileged App Port. Record the exact number. Verify the www alias and generated canonical redirect. Keep the panel web root empty. Place the application outside htdocs.
2. **WordPress Site** — `store.lovybee.com`, a different Linux user, separate PHP-FPM pool and a supported PHP version checked against the installed WordPress, Woo and gateway versions. Use a separate admin identity and the site's Databases tab to confirm a dedicated database and a user with privileges on that database alone. Keep the generated configuration protected and local to this site. Never share the storefront user or database credentials. Confirm cross-user reads of both private homes are denied. Do not recursively chmod CloudPanel directories.
3. For provider testing require a separate restricted staging installation, separate DB, users, cookies, mail sink, backup namespace and no live provider access. The adapter allows `staging.lovybee.com` with prior authorization. Do not create a staging DNS record without permission. The synthetic fixture needs no DNS. The staging store can be exercised from a local browser with exact permitted public-read origins or by an approved same-origin test harness. Do not place a second app on the same host/path as WordPress.
4. Keep WordPress non-indexable. Install only the reviewed runtime PHP files per [commerce setup](READINESS.md). Verify the store guard is active before product import. Disable outgoing mail, gateway activation, courier imports, order webhooks and automatic pickups. Keep wp-admin and wp-login restricted using a site-specific trusted access path, preserving any needed public Woo AJAX or verified provider callbacks.

## 2. Obtain a reviewed release

### Existing CloudPanel installation

1. Keep the existing site root, private port, PM2 and runtime settings. Back up the previous helper outside the web root. Replace only `~/lovybee/shared/lovybee-update.sh` with [the reviewed helper](../ops/lovybee-update.sh) using Linux line endings. The old helper rejects searchable releases. As the site user run `bash ~/lovybee/shared/lovybee-update.sh check` and record the current full commit ID and mode.
2. In **Actions → Verify Next.js and prepare offline release → Run workflow**, choose the reviewed `main` commit. Choose `catalogue` for public catalogue search or `release` for the default closed build. Both use local products with checkout and payments disabled. Pushes and pull requests exercise both archives without publishing them. Only manual runs on main retain the chosen artifact for five days. Neither job accesses the VPS.
3. Wait for both Ubuntu jobs. Check repository, commit, mode and green checks. Extract the outer ZIP from `lovybee-<mode>-<commit>` on a trusted computer. Verify the inner archive using the matching SHA-256 file. A checksum alone cannot authenticate an untrusted source. Use a new commit per installation because both modes use the same commit-based release directory.
4. After deployment approval, upload only the intact `.tar.gz` to `~/lovybee/incoming`. Run `bash ~/lovybee/shared/lovybee-update.sh install` and paste the full verified checksum line. Review the proposed ID and mode. Type `ACTIVATE INDEXING` for catalogue or `ACTIVATE` for closed. Switching may briefly interrupt the frontend. Never overwrite a prepared directory.
5. Recheck with `check` and follow [the discovery checklist](SEO-LAUNCH.md#4-approve-and-publish-discovery-separately). Verify the public host separately since a proxy can add headers. If needed, run `bash ~/lovybee/shared/lovybee-update.sh rollback` with the retained previous ID and confirm its mode. A closed build restores the crawl block.

### Other build options

**Alternative read-only GitHub build** — use a separate trusted Ubuntu builder, or the Node site user off-peak only after resource review. If using an SSH deploy key, provision it later on that builder only, no write access. The artifact route requires no VPS deploy key. Do not replace an existing key. Use an interactive passphrase and authorized agent when possible.

```sh
umask 077
mkdir -p "$HOME/.ssh"
test ! -e "$HOME/.ssh/lovybee_readonly" && ssh-keygen -t ed25519 -f "$HOME/.ssh/lovybee_readonly" -C lovybee-readonly
cat "$HOME/.ssh/lovybee_readonly.pub"
```

Add only the public half to GitHub → akshhq/Lovybee → Settings → Deploy keys, leaving write access unchecked. Verify GitHub's SSH fingerprint via [published fingerprints](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/githubs-ssh-key-fingerprints) before trusting the host. This is a future SSH deployment step, independent of merchant keys.

```sh
export GIT_SSH_COMMAND="ssh -i $HOME/.ssh/lovybee_readonly -o IdentitiesOnly=yes -o StrictHostKeyChecking=yes"
read -r -p 'Reviewed full main SHA: ' sha
[[ $sha =~ ^[a-f0-9]{40}$ ]] || exit 1
git clone --branch main --single-branch git@github.com:akshhq/Lovybee.git "$HOME/build-$sha"
cd "$HOME/build-$sha" || exit 1
test "$(git rev-parse HEAD)" = "$sha" || exit 1
node -v
npm ci
npm audit --audit-level=high && npm run lint && npm run typecheck && npm test || exit 1
npm run build:release && bash ops/package.sh
```

Use one build per immutable release ID. Retain an approved fallback release under its previous SHA. For later Woo builds use the separate signed-off process in [READINESS](READINESS.md) in a clean builder, replacing only the build command. Never overwrite an installed SHA with a new settings combination. Use a new reviewed commit for a new release. Do not package staging. No release tar contains Git, source documents, providers, .env or customer databases.

## 3. Prepare the Node user

Run in Bash as that user. In CloudPanel select Node 24 for this site, reconnect and verify the version. Use the user's Node installation and a private PM2 home. Review the PM2 package versions before installation.

```sh
set -euo pipefail
umask 077
test "$(id -u)" -ne 0
test "$(node -p 'process.versions.node.split(".")[0]')" = 24
export LB_ROOT="$HOME/lovybee"
export PM2_HOME="$LB_ROOT/pm2"
mkdir -p "$LB_ROOT"/{releases,incoming,shared,pm2}
chmod 700 "$LB_ROOT" "$PM2_HOME"
read -r -p 'CloudPanel App Port: ' PORT
[[ $PORT =~ ^[1-9][0-9]{3,4}$ ]] && ((PORT>=1024 && PORT<=65535)) || exit 1
export PORT
ss -ltn "sport = :$PORT"
printf 'export PORT=%s\n' "$PORT" > "$LB_ROOT/shared/runtime.env"
chmod 600 "$LB_ROOT/shared/runtime.env"
npm install --prefix "$LB_ROOT/shared/tools" pm2@6 --save-exact
export PATH="$LB_ROOT/shared/tools/node_modules/.bin:$PATH"
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
pm2 set pm2-logrotate:compress true
pm2 set pm2-logrotate:rotateInterval '0 0 * * *'
```

On first installation the port must be unused. On upgrades it must belong only to the known LovyBee worker. In subsequent shells export LB_ROOT and PM2_HOME again, restore PATH as above and run `source "$LB_ROOT/shared/runtime.env"`. Keep secrets out of PM2 environment dumps. Limit retention on the site's NGINX, PHP and PM2 daemon logs too. Use site-specific logging without query strings, cookies, headers or request bodies. If the panel cannot redact checkout session query strings, disable access logging on those routes until a safe per-site configuration is available.

Copy the verified tarball to `~/lovybee/incoming/` as the Node user. Run from the same configured shell.

```sh
read -r -p 'Reviewed full Git SHA: ' sha
read -r -p 'SHA-256 from trusted operator: ' digest
[[ $sha =~ ^[a-f0-9]{40}$ && $digest =~ ^[a-f0-9]{64}$ ]] || exit 1
cd "$LB_ROOT/incoming"
archive="lovybee-$sha.tar.gz"
printf '%s  %s\n' "$digest" "$archive" | sha256sum -c -
dest="$LB_ROOT/releases/$sha"
mkdir -m 700 "$dest"
tar --no-same-owner --no-same-permissions -xzf "$archive" -C "$dest"
cd "$dest"
npm ci --omit=dev --ignore-scripts --no-fund --no-audit
node scripts/port.cjs
bash ops/activate.sh "$sha"
pm2 status
curl -fsS "http://127.0.0.1:$PORT/api/health/"
ss -ltn "sport = :$PORT"
```

Check the listener is exactly 127.0.0.1. For a manual diagnostic in a stopped site run `PORT="$PORT" npm start` from the release directory. Never run it alongside the PM2 worker. Activation locks this site, stops the old worker gracefully, starts one worker from the selected immutable directory, probes health and shop, then switches current and saves the PM2 list. A failed probe attempts the previous release. Allow a brief maintenance window. No zero-downtime guarantee. Preserve at least two working versions and monitor disk use.

**Reboot persistence** — follow [CloudPanel PM2 guidance](https://www.cloudpanel.io/docs/v2/nodejs/deployment/pm2/) under the site user. After pm2 save, print the exact entry and add it once with crontab -e, retaining other entries.

```sh
pm2 save
printf '@reboot PATH=%s PM2_HOME=%s %s resurrect >/dev/null 2>&1\n' "$PATH" "$PM2_HOME" "$(command -v pm2)"
crontab -e
crontab -l
```

Recheck the saved PATH on Node updates. Test resurrection in isolated staging. Wait for an authorized maintenance reboot of the shared machine. Never reboot just to test this site.

## 4. DNS, NGINX and certificates

Only after review and approval, record prior values and TTLs. In Hostinger hPanel → Domains → lovybee.com → DNS management, preserve nameservers, MX, SPF, DKIM, DMARC and unrelated records. Confirm the zone is authoritative first.

| Type | Name | Target |
|---|---|---|
| A | @ | VPS_PUBLIC_IP |
| CNAME | www | lovybee.com |
| A | store | VPS_PUBLIC_IP |

Resolve conflicting A/AAAA/CNAME for these three names with the owner. Never silently drop other records. Verify `dig +short A lovybee.com`, `dig +short CNAME www.lovybee.com`, `dig +short A store.lovybee.com` and AAAA for all names. Have the panel operator confirm HTTP and HTTPS reachability. No global firewall changes. Arrange a maintenance window for public validation. Use an approved DNS challenge or existing valid certificate before cutover if needed.

Back up the two site vhosts in the operator vault. In CloudPanel **Vhost** merge [Node example](../ops/nginx-node.conf.example) and [store example](../ops/nginx-store.conf.example) only in the respective sites. Keep the managed template, correct socket and ACME route. Ensure the PHP host bypasses all proxy and page caches. Validate and save using the panel. In each site's SSL/TLS tab issue Let's Encrypt for apex plus www together and store separately. Enforce HTTP → HTTPS with a fixed target host. Preserve path and query on www → apex with a permanent redirect. Do not introduce a second conflicting www server. Never turn on HSTS across all subdomains before independent TLS validation.

```sh
curl -sSI http://lovybee.com/
curl -sSI 'https://www.lovybee.com/shop/?q=lamp'
curl -fsS https://lovybee.com/api/health/
curl -sSI https://lovybee.com/checkout/
curl -sSI https://store.lovybee.com/checkout/
curl -fsS https://lovybee.com/robots.txt
curl -fsS https://lovybee.com/sitemap.xml
```

Require 301/308 to the expected HTTPS address, no TLS errors, 200 health, private no-store and noindex on checkout, the intended homepage indexing state and no public App Port. Probe the 19 current product URLs plus account, filters and cart in a fresh browser. Repeat after each release. Keep the store and storefront on separate host-only cookies, with no shared domain cookie. Check exact CORS and no-store at both application and edge. Monitor every 5 minutes from an approved external monitor plus the private health probe. Alert on failed responses, 5xx, restarts, low disk, slow checkout, mail failure, pending payment or shipment reconciliation and missing backups.

## 5. Backup and restore

Use owner-approved existing off-host encrypted storage. Do not buy storage. Back up release tarballs and their verified checksums, encrypted site-specific configs, DNS and vhost exports after each change. Keep SSH and recovery secrets separately in the owner's vault. On the WordPress user verify wp-cli, restic and database client versions. Copy only [wp-backup.sh](../ops/wp-backup.sh) outside htdocs. Provision a private repository and password file under owner control, outside the web root. Use a restricted, preferably append-only repository with separate retention privileges. No passwords on the command line.

```sh
umask 077
mkdir -p "$HOME/lovybee-ops"
cd "$HOME/lovybee-ops"
chmod 700 wp-backup.sh
chmod 600 backup.env
source ./backup.env
wp --path="$WP_ROOT" db check
restic snapshots
bash ./wp-backup.sh
restic check
printf '17 2 * * * PATH=%s /bin/bash -c %q\n' "$PATH" 'cd "$HOME/lovybee-ops" && source ./backup.env && nice -n 15 bash ./wp-backup.sh'
crontab -e
```

backup.env must export WP_ROOT (the exact store site directory), RESTIC_REPOSITORY and RESTIC_PASSWORD_FILE. Use a separate repository from other tenants. Initialize an empty approved repository once with `restic init` if required. Add the printed daily job to this user's existing cron with monitored failure output. Check the first timed run and alert on missing snapshots. Back up before updates. Agree recovery targets with the owner, increase frequency for order volume and test disk headroom for temporary SQL. Plan for at least daily and weekly recovery points. No shared database dump. Archive uploads consistently during a quiet period, pausing writes if cross-file consistency is required.

Rehearse restore into a **new isolated test site and empty test DB** with outgoing traffic, cron, email and fulfilment blocked. Never import a backup into the active database for a code rollback.

```sh
read -r -p 'Approved snapshot ID: ' snapshot
restore=$(mktemp -d "$HOME/restore.XXXXXXXX")
restic ls "$snapshot"
restic restore "$snapshot" --target "$restore"
find "$restore" -name store.sql -o -name wp-config.php
```

Copy the restored code and uploads into the isolated site, excluding production wp-config.php and integration secrets. Use a new site-specific wp-config.php. Confirm the staging DB name and user twice with `wp --path="$TEST_ROOT" config get DB_NAME` and panel records. Set TEST_ROOT and SQL to the approved isolated test path and restored dump.

```sh
wp --path="$TEST_ROOT" --skip-plugins --skip-themes db import "$SQL"
wp --path="$TEST_ROOT" --skip-plugins --skip-themes search-replace 'https://store.lovybee.com' 'https://staging.lovybee.com' --skip-columns=guid --dry-run
```

Review replacements, scrub customers and provider options before any network access, then repeat without --dry-run only on the test copy. Verify media, order counts, SKU stock, taxes and account isolation. Record recovery time and last recoverable order. A live recovery requires a write freeze, new backup and reconciliation of all newer payments, orders, refunds, stock, emails and shipments before reopening.

## 6. Rollback and troubleshooting

Set the previous trusted full SHA and reload the Node user environment. Run `bash "$LB_ROOT/releases/$previous/ops/activate.sh" "$previous"`. Confirm PM2 status, health, pages and the restored indexing mode. A code rollback cannot reverse money movement. Close Woo checkout independently, suspend courier sync and mail on any ordering incident. Preserve evidence, reconcile and obtain approval. Revert only the affected vhost or DNS entries from the saved record when authorized. Keep the previous host until TTLs have expired and acceptance is complete.

| Symptom | First checks |
|---|---|
| DNS or SSL | Compare authoritative A, AAAA, CNAME, TTL and CAA. Check ACME path, SAN coverage, renewal and www alias. Keep TLS verification on. |
| 502, restart loop | Check site user, correct PM2_HOME, pm2 status, pm2 logs lovybee --lines 40 --nostream locally, port, ss, health, Node version and memory. Revert the release if needed. |
| Missing assets or 404 | Compare current SHA, .next/BUILD_ID, trailing slash and /_next/static. Remove conflicting per-site static regex or stale edge cache. |
| Permission error | Check directory ownership, execute permissions on parent directories, PHP pool and per-site DB grants. Never use chmod 777. |
| Store unavailable or CORS | Check TLS, exact frontend origin, WordPress permalinks, public Store API response type, OPTIONS and blocked redirects. Do not add wildcard credentials. |
| Wrong price, cart or payment | Stop checkout. Verify SKU, variation and quantity limits, currency, session, coupon, stock and price recheck. Confirm capture in Woo and Razorpay. Never mark paid from a redirect. |
| No email or dispatch | Check guard, sink, scheduled actions and verified paid state. Search by merchant order reference before retry. Never create a second shipment to fix uncertain sync. |

## Native checkout (separate merchant acceptance)

The offline catalogue/release stays closed. After merchant approval, use [native checkout installation and staging acceptance](NATIVE-CHECKOUT.md) to install the Woo-side adapter on its own site. Do not upload PHP plugin source to the public Next document root. Do not enable payment or dispatch solely because a frontend build passed.
