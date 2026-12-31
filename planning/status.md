# Status and change log

The following entries are chronological. For current setup see [the index](README.md).

## Initial local validation · 2026-12-31

- Based on upstream a3cfbac7b. Added planning links and a local config generator without modifying product code. Reuse the library instead of maintaining a duplicate index.
- Corrected the app hostname to artifacts.dioo.dev. Commit 3d2a04d7b added optional one-domain HTML after v0.42.0. Selected dioo.dev for generated frame subdomains. Both layouts passed local dry runs with dummy IDs. No live routes applied.
- Built root and Worker with locked dependencies. Wrangler dry run measured about 6.1 MiB compressed. Check the existing Workers plan limit before deploying. No plan changes authorized.
- Passed 66 local host tests covering the library, OAuth, events and webhooks, plus nine Worker frame tests. No live cloud callback or sign-in has been tested.
- Cloudflare connector repeatedly requested reauthentication. Stopped retries. Local Wrangler was signed out. No remote resources created.

## Deployment · 2026-12-31

- Confirmed dioo.dev active in InfoTech AI. Provisioned the open-artifacts D1 catalog and Worker with ROOMS and HUB. This initial build used the now-retired planning/plugins.mjs to bundle the upstream header-auth plugin. Only signed Access assertions for the library audience should establish browser identity. No owner-key fallback.
- Deployed first without routes, then attached the library hostname. Automatic review flagged the original frame coverage gap. Created and verified a second Access application for the frame suffix, with one owner allow rule on each application. After explicit owner approval, added the proxied wildcard AAAA pointing to 100:: and attached only the scoped frame route.
- Verified anonymous HTTPS requests to the index, a sample /a/ path, /mcp and both frame formats returned Access redirects. Verified workers.dev and preview URLs are disabled. The additional 30 local Worker config, plugin and hub tests passed. Local plugin startup accepted the production settings against a fake database.
- Initially, browser Access intercepted MCP discovery. The native OAuth routing below superseded that setup.

## Owner login fix

The dashboard email differed from the Access identity. Updated the sole owner and restricted both app policies to that verified individual without changing the shared domain policy. Switched from the example plugin to the built-in cloudflare-access provider. All ten provider tests passed and the signed-in library loaded. Keep the owner email private.

## Hosted Page test and Access redirects

The first uploaded Page opened its shell, but a Cloudflare login in an iframe was blocked. Signing in at each frame origin as a top-level document worked. Added the optional OA_ACCESS_FRAMES switch in the Worker and config generator. The browser now visits fixed return endpoints on each frame origin before loading an authorized artifact. The first version required a document destination header and failed on the live site. The deployed version skips known iframe requests and also handles missing destination headers. The 30-minute host-only navigation hint grants no access. Signed-in users may see redirects on the first visit. URLs carrying arbitrary query parameters skip this behavior.

Verified a fresh counter rendered automatically and incremented, then moved the counter to Trash. The timer loaded, responded to controls and preserved an agent-directed comment across visits. At this stage there was no cloud subscriber. The timer was uploaded as a separate copy. Signed-out requests to the library, timer, MCP and both frame return hosts redirected to Access. The combined Worker and webhook suite passed 91 tests. No shared service credentials created.

## Hosted OAuth and feedback · 2026-12-31

- Limited the Access exceptions to the nine MCP and OAuth protocol paths in [deployment](deployment.md). Anonymous MCP POST returned 401. Authorization, index, artifact, device link and interactive frame requests still redirected to Access.
- Deployed the ChatGPT client metadata compatibility patch after 64 OAuth, event and webhook tests passed. Connected the private ChatGPT plugin with read, write and comment scopes. Verified retrieval of an existing comment.
- Verified a signed webhook subscription. Reading comments alone left the artifact unregistered. A full Artifact read registered it and a fresh directed comment reached the webhook successfully. The event triggered a cloud task and the original ChatGPT conversation quoted the new comment without polling. Paused the one-time test. This receipt test did not edit the Page.

## Cross-client workflow · 2026-12-31

- The ChatGPT cloud thread revised the same hosted Page on explicit request. A browser check confirmed the changed controls worked. The original thread contained one agent reply and was resolved. Other test threads stayed open.
- Automatic feedback delivery and the requested edit were separate tests. The one-time task remained active after receipt until the originating conversation explicitly paused it. Verify task state after every test.
- Connected personal Claude through its published OAuth identity. Claude independently read the updated source and the resolved thread, including the reply. No client-specific server patch was needed for Claude.
- Added the optional hosted skills overlay and [maintenance guide](skills.md). The local daemon and third-party hosts default to the previous behavior.

## Hosted skill rollout · 2026-12-31

Deployed fca9578c0 to the existing Worker with OA_MCP_SKILLS=1. The TypeScript check, guide freshness check, Worker dry run and 179 targeted tests passed. Anonymous MCP requests still returned 401, discovery returned 200 and the library, sample Page, frame, device link and authorization screen redirected to Access. No OAuth or storage migration was required.

The existing personal Claude connection returned matching skill URIs and digests on live Artifact and ArtifactComments reads. The digest matched the committed bundle. Both excerpts were tool-specific. Native skills/list and skills/get were tested on the authenticated test host in both protocol eras. Client-side discovery and ChatGPT consumption of the new excerpts remain separate checks.

## Hosted attribution · 2026-12-31

Deployed 483249228 with OA_MCP_ATTRIBUTION=1. The Mac previously had only the local Open Artifacts plugin. Added hosted-artifacts separately and completed the Codex OAuth flow. An already-running chat lacked the new native tools, so verification used Codex app-server MCP tool calls in a fresh ephemeral session without a model turn. Browser actions still use the signed-in person. Do not use browser writes as an agent fallback.

On a Claude-created Page, a conditional HTML edit and a new whole-artifact comment were verified through MCP and the owner browser. Artifact options displayed the last agent edit and the comments panel identified Codex independently of the earlier browser post. No old authors were rewritten. Two-grant tests cover separate names, including identical client display labels. TypeScript, Shell and Worker builds passed. The targeted suite passed 423 tests and skipped one Windows-only file locking check on macOS.

## Next checks

1. Exercise a fresh login on a phone and after Access session expiry.
2. Verify a new named Claude reply and ChatGPT reply using refreshed connector schemas. Test independent Codex cloud access separately.
3. Check webhook renewal and retries. Claude event support has not been demonstrated. Keep a single active consumer per handoff.

## Account profiles and per-user agents

Deployed the [identity model](identities.md) on the existing private Worker after backing up D1. Confirmed Profile saves the display name across a reload and keeps the Access address. Anonymous library access redirected and anonymous MCP returned 401. The connected hosted client successfully read an existing artifact. No invitations or Access policy changes.

TypeScript, Shell, frame, Worker and Wrangler dry run passed. The targeted suite passed 562 checks with one Windows-only skip. Tests covered same-name people, separate clients, reconnect, attempted attribution override, edit audit linkage and renamed comment authors. Multi-account verification used local fixtures. Test real collaborators before enabling invitations. Existing unbound authors remain unchanged.
