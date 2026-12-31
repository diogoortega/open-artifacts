# Profiles and agent ownership

The account menu opens Profile in the library and viewer. A same-origin browser POST to /api/open-artifacts.auth.profile accepts only a name, trimmed and normalized to NFC, up to 64 UTF-16 units. Access supplies the verified email. The catalog reads users.preferred_name ahead of the provider name. Names are mutable and can collide.

Migration 1000001 adds that nullable column and oa_agent_identities. With OA_MCP_ATTRIBUTION enabled the host validates the grant, resource, token and user, then looks up or creates one opaque actor ID per (user_id, client_id). This ID survives reconnects to the same registered client. Separate accounts get separate IDs even when the name and client match. This represents a client for one person across devices and threads. It cannot identify an individual model or thread.

New MCP comment authors and resolution records carry agentIdentity. Creation and edit audit details pair it with the account ID while the audit actor retains the credential reference. Supported history entries use the stable ID. For future possessive labels, check artifact access first, join the actor to its user, and format the current preferred name and the server's client label. Fall back to the client label when no safe owner name is available. Keep account emails and OAuth metadata private. Never derive privileges from a comment, display name or stored actor ID.

Human edits compare verified principals. Old messages without a key cannot safely be claimed by matching names. Preserve their original labels. Do not backfill by matching text or email. A browser post previously made by an agent remains under the browser account.

## Before opening invitations

Keep Access private until explicitly changed. Test two distinct accounts and grants against the same disposable artifact. Verify commenter versus editor permissions, duplicate names, independent replies, rename, revocation and reconnection. Check that the signed-in person matches the grant holder, that permissions follow the artifact and that the other account stays isolated. Review account deletion and the treatment of legacy messages before inviting anyone.
