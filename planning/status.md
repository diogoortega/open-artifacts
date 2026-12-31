# Status and change log

## 2026-12-31 · custom branch

- Based on upstream a3cfbac7b. Added planning links and a local config generator without modifying product code. Reuse the library instead of maintaining a duplicate index.
- Corrected the app hostname to artifacts.dioo.dev. Commit 3d2a04d7b added optional one-domain HTML after v0.42.0. Selected dioo.dev for generated frame subdomains. Both layouts passed local dry runs with dummy IDs. No live routes applied.
- Built root and Worker with locked dependencies. Wrangler dry run measured about 6.1 MiB compressed. Check the existing Workers plan limit before deploying. No plan changes authorized.
- Passed 66 local host tests covering the library, OAuth, events and webhooks, plus nine Worker frame tests. No live cloud callback or sign-in has been tested.
- Cloudflare connector repeatedly requested reauthentication. Stopped retries. Local Wrangler was signed out. No remote resources created.

## Next checks

1. Confirm zone ownership, content layout, deployment credentials and existing routes.
2. Follow [deployment](deployment.md). Record the resulting commit, date, verification results and any rollback here. Keep service identifiers in private operations records.
3. Test a disposable artifact from an eligible cloud conversation with the Mac disconnected. Document which conversation receives feedback, including failure and retry behavior.
