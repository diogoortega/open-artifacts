# Status and change log

## 2026-12-31 · custom branch

- Based on upstream a3cfbac7b. Added planning links and a local config generator without modifying product code. Reuse the library instead of maintaining a duplicate index.
- Corrected the app hostname to artifacts.dioo.dev. Commit 3d2a04d7b added optional one-domain HTML after v0.42.0. Selected dioo.dev for generated frame subdomains. Both layouts passed local dry runs with dummy IDs. No live routes applied.
- Built root and Worker with locked dependencies. Wrangler dry run measured about 6.1 MiB compressed. Check the existing Workers plan limit before deploying. No plan changes authorized.
- Passed 66 local host tests covering the library, OAuth, events and webhooks, plus nine Worker frame tests. No live cloud callback or sign-in has been tested.
- Cloudflare connector repeatedly requested reauthentication. Stopped retries. Local Wrangler was signed out. No remote resources created.

## Deployment · 2026-12-31

- Confirmed dioo.dev active in InfoTech AI. Provisioned the open-artifacts D1 catalog and Worker with ROOMS and HUB. The build uses planning/plugins.mjs to bundle the upstream header-auth plugin. Only signed Access assertions for the library audience should establish browser identity. No owner-key fallback.
- Deployed first without routes, then attached the library hostname. Automatic review flagged the original frame coverage gap. Created and verified a second Access application for the frame suffix, with one owner allow rule on each application. After explicit owner approval, added the proxied wildcard AAAA pointing to 100:: and attached only the scoped frame route.
- Verified anonymous HTTPS requests to the index, a sample /a/ path, /mcp and both frame formats returned Access redirects. Verified workers.dev and preview URLs are disabled. The additional 30 local Worker config, plugin and hub tests passed. Local plugin startup accepted the production settings against a fake database.
- Webhook mode is configured, with no live subscription. Signed-out /mcp returns a browser redirect ahead of the application's OAuth challenge. A cloud client needs a compatible authenticated connection through both layers. Do not treat a successful Worker deployment as proof of webhook delivery.

## Owner login fix

The dashboard email differed from the Access identity. Updated the sole owner and restricted both app policies to that verified individual without changing the shared domain policy. Switched from the example plugin to the built-in cloudflare-access provider. All ten provider tests passed and the signed-in library loaded. Keep the owner email private.

## Hosted Page test and Access redirects

The first uploaded Page opened its shell, but a Cloudflare login in an iframe was blocked. Signing in at each frame origin as a top-level document worked. Added the optional OA_ACCESS_FRAMES switch in the Worker and config generator. The browser now visits fixed return endpoints on each frame origin before loading an authorized artifact. The first version required a document destination header and failed on the live site. The deployed version skips known iframe requests and also handles missing destination headers. The 30-minute host-only navigation hint grants no access. Signed-in users may see redirects on the first visit. URLs carrying arbitrary query parameters skip this behavior.

Verified a fresh counter rendered automatically and incremented, then moved the counter to Trash. The timer loaded, responded to controls and preserved an agent-directed comment across visits. No cloud subscriber has claimed it. The timer was uploaded as a separate copy. Signed-out requests to the library, timer, MCP and both frame return hosts redirected to Access. The combined Worker and webhook suite passed 91 tests. No shared service credentials created.

## Hosted OAuth and feedback · 2026-12-31

- Limited the Access exceptions to the nine MCP and OAuth protocol paths in [deployment](deployment.md). Anonymous MCP POST returned 401. Authorization, index, artifact, device link and interactive frame requests still redirected to Access.
- Deployed the ChatGPT client metadata compatibility patch after 64 OAuth, event and webhook tests passed. Connected the private ChatGPT plugin with read, write and comment scopes. Verified retrieval of an existing comment.
- Verified a signed webhook subscription. Reading comments alone left the artifact unregistered. A full Artifact read registered it and a fresh directed comment reached the webhook successfully. The event triggered a cloud task and the original ChatGPT conversation quoted the new comment without polling. Paused the one-time test. No revisions made.

## Next checks

1. Repeat on a phone and after Access session expiry.
2. Test a revision, reply and resolution on a disposable artifact. Check webhook renewal separately.
