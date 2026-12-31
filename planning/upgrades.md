# Upgrades and rollback

Keep main identical to upstream. Use custom for fork work. Prefer host plugins and generated configuration to edits under packages/. The checkout has a local shortcut for updating main. The explicit equivalent below works in a new clone too.

From a clean custom checkout with origin pointing to the fork and upstream to openartifactsai/open-artifacts, run:

```sh
git fetch upstream refs/heads/main:refs/heads/main --tags
git log --oneline custom..main
git switch -c review/upstream-YYYY-MM-DD
git merge main
```

Stop on non-fast-forward or conflicts and review before proceeding. Check the host config schema, new migrations, routes, authentication, browser isolation and webhook changes. Rebuild, regenerate the ignored config from the new template, compare with the previous private version and repeat the deployment checks. After review, fast-forward custom to the tested branch and push main and custom to origin. Avoid release tags and upstream publishing workflows. Keep the desktop plugin version separate from the deployed server revision.

Before production updates, record the current Worker version and bindings privately, export D1 and back up artifact data separately. D1 alone does not include Durable Object files. Check migration compatibility before rolling back code. If privacy tests fail, block ingress first, then restore a compatible Worker version and rerun the signed-out checks. Never reset storage to fix a routing issue.

## Frame authentication patch

During merges review the two hooks in packages/host-cloudflare/src/site.ts, the helper frame-access.ts and its matching test. The generated deployment sets OA_ACCESS_FRAMES=1. Disabling it removes the extra redirects but embedded login can then fail. Test a new Page with fresh frame hostnames and verify signed-out requests remain blocked. Check the upstream deployment guide before changing OAuth routes. Do not copy Cloudflare credentials into skills or project files.

## Attribution patch

Review the grant lookup in catalog.ts, mcp/attribution.ts and the hosted tool definitions in mcp/tools.ts. Keep the comment create action and agent names consistent in server-sdk/frame, type-server/db-host and the hosted tests. Verify the owner Shell boot and title menu plus all locales. Check agent identities against actual client IDs when providers change. Retest the browser human path and unchanged attribution on stale writes.

## Fork patch inventory

- Keep the root agent instructions, branch policy and planning links. Discard any upstream instruction to merge fork changes into main.
- Check the native cloudflare-access provider, same-site Page switches, scoped frame Worker route and owner-only frame login on both frame formats. The former header-auth example is retired.
- Review packages/host/src/core/mcp/cimd.ts and mcp-oauth.test.ts. Retire the ChatGPT dual-mode exception only when upstream supports the same verified public client and rejects unrelated confidential clients. Retest both clients without a shared credential.
- Compare upstream skill discovery with [the overlay](skills.md). Prefer upstream dispatch if it passes the manifest, resource, tool pairing and error tests. Preserve the inline fallback for clients that cannot read resources. Rebuild both the skill and the Worker.
- Use two connections to a disposable Page. Check a conditional edit, stale write refusal, visibility of the latest revision and resolved thread, then a single event consumer. Keep private test details out of the log.

## Profile migration

Reserve 1000001 for the [identity model](identities.md). Check for upstream conflicts and preserve per-version migration checks even if lower upstream versions arrive later. Back up the catalog before deployment. For rollback leave the nullable column, actor table and comment metadata in place. Older code ignores the profile preference and can lose attribution on new writes. Pause collaboration until the stable identity checks are restored.
