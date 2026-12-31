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

## Next checks

1. Render a harmless interactive Page on desktop and phone. Check that the Access redirects for dynamically named frames do not interrupt embedding.
2. Confirm cloud client support for Access credentials during discovery, token exchange and calls. Do not enable Access Managed OAuth over the existing OAuth server without an integration design.
3. Follow the [cloud feedback test](deployment.md#cloud-feedback-test). Record verification outcomes here. Keep service identifiers and signed URLs private.
