import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { MCP_META, modernRequestHeaders, type McpMessage } from '@openartifactsai/protocol';
import { makeMcpHost } from './mcp-fixture.ts';

const uri = 'skill://hosted-artifacts/SKILL.md';
const extension = 'io.modelcontextprotocol/skills';

for (const modern of [false, true]) {
  test('hosted skill manifest, tool pairing and delivery, modern=' + modern, async t => {
    const host = await makeMcpHost({ env: { OA_MCP_SKILLS: '1', OA_MCP_EVENTS: 'webhook' } });
    t.after(() => host.close());
    const ada = await host.person('Ada');
    const token = (await host.connect(ada.cookie)).access_token;
    const rpc = async (method: string, input: Record<string, unknown> = {}) => {
      const params = modern ? { ...input, _meta: { [MCP_META.protocolVersion]: '2026-07-28',
        [MCP_META.clientCapabilities]: {}, [MCP_META.clientInfo]: { name: 'test', version: '1' } } } : input;
      const headers = modern ? modernRequestHeaders({ jsonrpc: '2.0', id: 1, method, params } as McpMessage) : {};
      return (await host.rpc(token, method, params, headers)).body as Record<string, any>;
    };
    const info = (await rpc(modern ? 'server/discover' : 'initialize')).result;
    assert.ok(info.capabilities.extensions[extension]);
    if (modern) assert.ok(info.capabilities.extensions['io.modelcontextprotocol/events']);
    const [manifest] = (await rpc('skills/list')).result.skills;
    assert.equal(manifest.uri, uri);
    assert.deepEqual((await rpc('skills/get', { uri })).result.skill, manifest);
    assert.equal((await rpc('skills/get', { uri: uri + '/..' })).error.code, -32602);
    assert.equal((await rpc('resources/read', { uri: 'skill://unknown/SKILL.md' })).error.code, -32602);
    const resources = (await rpc('resources/list')).result.resources;
    assert.ok(resources.some((r: { uri: string }) => r.uri === uri));
    assert.ok(resources.some((r: { uri: string }) => r.uri.startsWith('ui://')));
    const text = await readFile(new URL('../../../skills/hosted-artifacts/SKILL.md', import.meta.url), 'utf8');
    assert.equal((await rpc('resources/read', { uri })).result.contents[0].text, text);
    const digest = 'sha256:' + createHash('sha256').update(text).digest('hex');
    assert.deepEqual(manifest.resources, [{ uri, digest, size: Buffer.byteLength(text) }]);
    const tools = (await rpc('tools/list')).result.tools;
    assert.equal(tools.length, 4);
    for (const tool of tools) {
      assert.equal(tool._meta['open-artifacts/guide'].digest, digest);
      assert.ok(tool.description.includes(uri));
      assert.ok(text.includes('## ' + tool.name + '\n'));
    }
    const row = await host.artifact(ada.user);
    const url = 'open-artifacts://artifact/' + row.id;
    const read = await rpc('tools/call', { name: 'Artifact', arguments: { action: 'read', url } });
    const data = JSON.parse(read.result.content[0].text);
    assert.equal(data.url, url);
    assert.equal(data.skill.digest, digest);
    assert.match(data.skill.instructions, /if_match/);
    assert.equal(read.result.content.length, 1);
    const second = (await host.connect(ada.cookie)).access_token;
    host.threads.set(row.id, [{ id: 'th1', agent: true, status: 'resolved', messages: [] }]);
    const comments = await host.tool(second, 'ArtifactComments', { action: 'read', url, all: true });
    assert.match((comments.skill as { instructions: string }).instructions, /thread_id/);
    assert.equal((comments.threads as { status: string }[])[0]?.status, 'resolved');
    const bad = await rpc('tools/call', { name: 'Artifact', arguments: { action: 'read' } });
    assert.equal(bad.result.isError, true);
    assert.equal(JSON.parse(bad.result.content[0].text).skill, undefined);
  });
}

test('disabled by default and behind OAuth', async t => {
  const host = await makeMcpHost();
  t.after(() => host.close());
  const token = (await host.connect((await host.person('Ada')).cookie)).access_token;
  assert.equal((await host.rpc('', 'skills/list')).status, 401);
  assert.equal(((await host.rpc(token, 'skills/list')).body.error as { code: number }).code, -32601);
  assert.equal((await host.tool(token, 'Artifact', { action: 'list' })).skill, undefined);
});
