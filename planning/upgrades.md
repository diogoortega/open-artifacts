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
