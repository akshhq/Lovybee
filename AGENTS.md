# LovyBee engineering handoff

Work only in this project. Preserve the two collection identities, designs, motion and reduced-motion paths. Maintain SKU, slug and approved media mappings. No source geometry, test records or intake documents in public, Git or release files.

- Use Node 24 LTS and npm ci. Next runs on loopback behind CloudPanel. Never publish out/, a repo root or a staging build. See [deployment guide](docs/VPS.md).
- Default to disconnected release, no indexing, no payments, notifications or fulfilment. Do not use merchant keys, provision infrastructure, push or deploy without authorization. The current migration is local for review. Use the owner's main branch when subsequently authorized.
- Keep secret material on the Woo site. Public Store API reads and approved guest Cart-Token checkout only. Keep checkout on LovyBee with the official Razorpay modal; Woo owns the cart, customer order, totals, credentials and provider reconciliation. Native payment activation is independently gated. Always recheck identity, SKU, stock, quantity and price. Never treat a redirect, cached offer or order status alone as payment evidence.
- Run npm run typecheck, npm run lint, npm test, the PHP checks and npm run build:release. Exercise the actual server with scripts/test-storefront.py and scripts/check-discovery.py. Rebuild the disconnected release after isolated staging tests.
- Never modify another site's files, processes, PM2 home, databases, global NGINX, firewall or DNS. No routine root access. Review backup recovery, approvals and commercial scope before launch.
- Keep internal TODO.md, PRODUCTION-RUNBOOK.md and UPLOAD-FILE.md private. Public operational instructions belong in docs and must contain no private data.
