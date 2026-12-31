# Private artifact library

**Use the custom branch.** [Open the library](https://artifacts.dioo.dev/) · [Remote MCP endpoint](https://artifacts.dioo.dev/mcp) · [Hosted skill](../skills/hosted-artifacts/SKILL.md)

| Task | Start here |
| --- | --- |
| Connect a client, edit, hand off or respond to feedback | [Agent runbook](agents.md) |
| Review profiles, agent ownership and collaborator readiness | [Identity model](identities.md) |
| Check what actually worked | [Status and change log](status.md) |
| Change a tool or its guide | [Skill delivery and tests](skills.md) |
| Maintain Cloudflare Access, Worker and OAuth | [Deployment](deployment.md) |
| Bring in upstream fixes or roll back | [Upgrade checklist](upgrades.md) |

ChatGPT has read and updated a hosted Page, replied and resolved a thread. A separate webhook test reached the originating chat. Personal Claude read the same saved revision and resolved conversation. Personal Claude also created a Page. Codex on the Mac edited it through its own OAuth connection and started a named comment thread. Claude event delivery and a separate Codex cloud runtime remain unverified.

The hosted skill is live. Claude returned the correct guide and matching digest on both artifact and comment reads. See [the skill contract](skills.md) for client behavior and verification.

The built-in library is the index. Stable links use /a/<id>. Local files stay separate until published. The owner signs into the library and frame hosts through Access. MCP uses a separate OAuth grant per connection.

This fork is public. Keep credentials, account IDs, owner identity, artifact contents, real feedback, private logs, signed frame addresses and generated deployment configuration out of Git.
