import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clientAuthor } from '../src/core/mcp/attribution.ts';
import { makeMcpHost } from './mcp-fixture.ts';

test('author comes from the grant client ID, not a client display name', () => {
  assert.equal(clientAuthor('https://chatgpt.com/oauth/codex/client.json'), 'Codex');
  assert.equal(clientAuthor('https://chatgpt.com/oauth/client.json'), 'ChatGPT');
  assert.equal(clientAuthor('https://claude.ai/oauth/mcp-oauth-client-metadata'), 'Claude');
  assert.equal(clientAuthor('Claude'), 'MCP agent');
  assert.equal(clientAuthor('https://claude.ai.example.org/oauth/mcp-oauth-client-metadata'), 'MCP agent');
});

test('hosted comment creation is a scoped write and publication cannot overwrite attribution', async t => {
  const host = await makeMcpHost({ env: { OA_MCP_ATTRIBUTION: '1', OA_MCP_SKILLS: '1' } });
  t.after(() => host.close());
  const ada = await host.person('Ada');
  const token = (await host.connect(ada.cookie)).access_token;
  const readOnly = (await host.connect(ada.cookie, { scope: 'artifacts.read' })).access_token;
  const row = await host.artifact(ada.user);
  const url = 'open-artifacts://artifact/' + row.id;
  const list = (await host.rpc(token, 'tools/list')).body.result as Record<string, any>;
  const tool = list.tools.find((x: { name: string }) => x.name === 'ArtifactComments');
  assert.ok(tool.inputSchema.properties.action.enum.includes('create'));
  assert.equal(tool._meta['open-artifacts/actions'].create, 'write');
  assert.ok((await host.tool(readOnly, 'ArtifactComments', { action: 'create', url, text: 'test' })).error);
  assert.ok((await host.tool(token, 'ArtifactComments', { action: 'create', url, text: ' ' })).error);
  assert.ok((await host.tool(token, 'Artifact', { action: 'publish', url, files: { 'comments.json': '{}' } })).error);
  const write = await host.tool(token, 'Artifact', { action: 'publish', url, files: { 'index.html': 'ok' }, agentName: 'Claude' });
  assert.ok(!write.error);
  const manifest = await host.tool(token, 'Artifact', { action: 'read', url });
  assert.equal((manifest.last_agent_edit as { name: string }).name, 'MCP agent');
});

test('two grants for the same owner keep separate names across edits and comments', async t => {
  const host = await makeMcpHost({ env: { OA_MCP_ATTRIBUTION: '1' } });
  t.after(() => host.close());
  const ada = await host.person('Ada');
  const row = await host.artifact(ada.user);
  const url = 'open-artifacts://artifact/' + row.id;
  const connect = async (clientId: string) => {
    const redirectUri = 'https://client.example/callback';
    host.documents.set(clientId, { body: JSON.stringify({ client_id: clientId, client_name: 'Same label', redirect_uris: [redirectUri] }) });
    return (await host.connect(ada.cookie, { clientId, redirectUri })).access_token;
  };
  const codex = await connect('https://chatgpt.com/oauth/codex/client.json');
  const claude = await connect('https://claude.ai/oauth/mcp-oauth-client-metadata');
  host.threads.set(row.id, [{ id: 'th1', agent: true, status: 'open', messages: [] }]);
  for (const [token, other, name] of [[codex, claude, 'Codex'], [claude, codex, 'Claude']] as const) {
    const saved = await host.tool(token, 'Artifact', { action: 'publish', url, files: { 'index.html': name } });
    assert.ok(!saved.error);
    const manifest = await host.tool(other, 'Artifact', { action: 'read', url });
    assert.equal((manifest.last_agent_edit as { name: string }).name, name);
    const reply = await host.tool(token, 'ArtifactComments', { action: 'reply', url, thread_id: 'th1', text: 'Ready', agentName: 'Fake' });
    assert.equal(reply.replied, true);
    assert.equal(host.actions.at(-1)?.args.agentName, name);
  }
});

test('the verified OAuth pair survives a reconnect and separates two people with the same name', async t => {
  const host = await makeMcpHost({ env: { OA_MCP_ATTRIBUTION: '1' } });
  t.after(() => host.close());
  const one = await host.person('One');
  const two = await host.person('Two');
  const clientId = 'https://chatgpt.com/oauth/codex/client.json';
  const redirectUri = 'https://client.example/callback';
  host.documents.set(clientId, { body: JSON.stringify({ client_id: clientId, client_name: 'Codex', redirect_uris: [redirectUri] }) });
  async function post(person: typeof one) {
    await host.catalog.setDisplayName(person.user.id, 'Alex');
    const row = await host.artifact(person.user);
    const token = (await host.connect(person.cookie, { clientId, redirectUri })).access_token;
    const url = 'open-artifacts://artifact/' + row.id;
    host.threads.set(row.id, [{ id: 'th1', agent: true, status: 'open', messages: [] }]);
    const reply = await host.tool(token, 'ArtifactComments', { action: 'reply', url, thread_id: 'th1', text: 'Ready', agentIdentity: 'fake' });
    assert.equal(reply.replied, true);
    const actor = host.actions.at(-1)?.args.agentIdentity;
    assert.ok(typeof actor === 'string' && actor !== 'fake');
    await host.tool(token, 'Artifact', { action: 'publish', url, files: { 'index.html': 'ok' } });
    const [audit] = await host.catalog.listAudit({ artifactId: row.id, actionPrefix: 'mcp.edit' });
    assert.equal((audit?.detail as { agentIdentity: string }).agentIdentity, actor);
    assert.equal((audit?.detail as { userId: string }).userId, person.user.id);
    return actor;
  }
  const first = await post(one);
  assert.notEqual(await post(two), first);
  assert.equal(await post(one), first);
});
