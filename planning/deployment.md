# Deployment runbook

Read [hosting](../docs/hosting.md#page-artifacts-on-one-domain), [Cloudflare](../docs/hosting-cloudflare.md) and [events](../docs/integrating/mcp-events.md) at the checkout being deployed.

## Routing decision

Keep the library, sign-in, API, MCP and /a/<id> on artifacts.dioo.dev. The browser embeds each artifact on a separate hostname. Keep the two-site default whenever possible. A dedicated content domain avoids sharing the app's cookie boundary with arbitrary HTML. Avoid a content domain used by other sensitive apps.

The owner selected dioo.dev for both. Set OA_CONTENT_ZONE=dioo.dev and add --allow-same-site-pages. The scoped route is *-oa.dioo.dev/* and must be checked against existing traffic. This enables both same-site settings. Pages still use separate hosts. Other services' domain-wide cookies can be exposed or overwritten. Keep HTTPS, owner-only access and self-only page networking. Custom published types remain disabled.

## Prepare privately

1. Confirm the account, plan, exact zone and existing DNS, certificates, Worker routes and Access policies. A suffix route such as *-oa.example.net/* still needs wildcard DNS. Never replace existing records or claim unrelated names. If the custom hostname is already set up, reconcile it before attaching a Worker custom domain.
2. Create an Access self-hosted application for the full app hostname with an allow rule for only the verified owner's email. Check for overlapping policies. Keep the library and frame applications owner-only. Use the narrow protocol exception below. Repeat for the frame pattern `*-oa.dioo.dev` with iframe support. Verify both policies before routing. Use the native cloudflare-access provider to verify Access assertions.
3. Check the [skill bundle](skills.md) with `node planning/build-guide.mjs --check`. Build from the repository root with npm ci and npm run build, then run `npm ci` and `npm run build` inside deploy/cloudflare. Create a dedicated D1 database named open-artifacts if absent. Set CF_ACCOUNT_ID, OA_D1_ID, OA_CONTENT_ZONE, OA_ACCESS_TEAM (team hostname) and OA_ACCESS_AUD (library application audience) in the local environment. Run `node planning/configure.mjs --allow-same-site-pages` from the root. It refuses to overwrite an existing ignored config. Archive the prior config privately before regeneration.
4. In deploy/cloudflare run ./node_modules/.bin/wrangler deploy --dry-run -c wrangler.local.jsonc and inspect the output. The initial template disables workers.dev, previews and routes. Verify the Worker name is unused before first deployment. For initial provisioning use a private mode-600 secrets JSON file under ignored .state/private, passed with --secrets-file. Include OA_SIGNING_KEYS (random signing secret) and OA_OWNERS (one verified Access identity, which can differ from the Cloudflare dashboard account). Preserve existing secrets on upgrades. OA_AUTH uses only the native cloudflare-access provider. Keep OA_PLUGINS empty. Deploy without routes first.
5. After Access and DNS review, regenerate with --routes-after-access for the first route attachment. Preserve the same content choice. Review every route before deploying. On upgrades preserve the approved routes. The generator does not create Access policies or DNS records itself.
6. Verify anonymous and other-account requests cannot read library, artifact, files, API or MCP. Check direct frame requests without valid authorization, token expiry and revocation. Frame URLs are bearer capabilities. An Access policy on the library does not automatically cover frames. Test frame authentication in Safari and desktop before use. Do not loosen authentication to fix embedding.

## Native MCP OAuth

Route these nine destinations on the library hostname through a separate Cloudflare Access Bypass policy. Only the protocol endpoints use native OAuth instead of interactive Access login.

- `/mcp`
- `/.well-known/oauth-protected-resource` and `/.well-known/oauth-protected-resource/mcp`
- `/.well-known/oauth-authorization-server` and `/.well-known/oauth-authorization-server/mcp`
- `/.well-known/openid-configuration`
- `/oauth/register`, `/oauth/token`, `/oauth/revoke`

Keep `/oauth/authorize`, the library, Link API, files and frame hosts behind Access. Discovery is public. Verify an anonymous POST to /mcp gets a Bearer 401 with resource metadata and a browser authorization request redirects to Access. To roll back, remove only the protocol application so the parent policy applies again. Revoke connected apps separately.

ChatGPT uses its stable client metadata document. The fork checks for explicit public-client support and the exact callback in cimd.ts. Keep PKCE S256 and issuer binding. Recheck the upstream OAuth tests before dropping the compatibility patch.

## Cloud feedback test

The site advertises webhook delivery only. The local Codex plugin does not register a cloud subscription. Connect Open Artifacts Cloud in ChatGPT using https://artifacts.dioo.dev/mcp, OAuth, and the artifact read, write and comments scopes.

Use Artifact with action read on a disposable Page through the subscribing connection, or publish one with it. ArtifactComments alone does not register a Page. The subscription covers the connection. Filter by artifact ID inside the task. Subscribe to artifact.feedback, verify the signed callback challenge and renewal, then use Send to agent. Check one delivery, one revision, a reply and resolution. A saved comment alone does not trigger delivery. Check retries and deduplication. Distinguish an automation run from waking the originating thread. Stop the test task. Use a disposable connection for revocation tests.

## Agent attribution

OA_MCP_ATTRIBUTION=1 enables the hosted create action and client attribution. Ship the matching host, type server, Page actions and Shell together. Rebuild the Shell before the Worker. Existing grants remain valid. On first request the host applies [the additive profile migration](identities.md). Verify the signed-in name after reload and repeat the two-account attribution tests. The owner sees the latest mcp.edit entry after reload. Disable this flag to revert tool behavior. Existing comments and audit entries persist. Test a new thread on a disposable Page with two different grants. Confirm that providing an author argument cannot override the grant.

## Hosted guide release

The generated Worker config enables OA_MCP_SKILLS=1. Check older ignored configs for this variable. Rebuild in deploy/cloudflare and run the dry run in step 4 before deploying the same config. Keep the existing bindings and secrets. Verify discovery, the anonymous 401, browser redirects and the authenticated skill result. See [client setup](agents.md) for both OAuth connectors and the event test shutdown procedure.

Local regression commands from the root require loopback access for the end-to-end host test.

```sh
node planning/build-guide.mjs --check
node --import ./scripts/test-env.mjs --test packages/host/test/mcp-*.test.ts packages/protocol/test/mcp-*.test.ts packages/protocol/test/skill.test.ts packages/host-cloudflare/test/frames.test.ts
```
