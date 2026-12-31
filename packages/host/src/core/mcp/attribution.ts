import type { Catalog } from '../catalog/catalog.ts';

// The grant binds this public OAuth client ID. Never trust a client-supplied display name or tool argument.
const clients = new Map([
  ['https://chatgpt.com/oauth/codex/client.json', 'Codex'],
  ['https://chatgpt.com/oauth/client.json', 'ChatGPT'],
  ['https://claude.ai/oauth/mcp-oauth-client-metadata', 'Claude'],
]);

export function clientAuthor(clientId: string): string {
  return clients.get(clientId) ?? 'MCP agent';
}

export async function lastAgentEdit(catalog: Catalog, artifactId: string) {
  const [entry] = await catalog.listAudit({ artifactId, actionPrefix: 'mcp.edit', limit: 1 });
  if (entry?.actorKind !== 'agent' || entry.action !== 'mcp.edit') return undefined;
  const name = (entry.detail as { name?: unknown } | null)?.name;
  return typeof name === 'string' ? { name, at: entry.at } : undefined;
}
