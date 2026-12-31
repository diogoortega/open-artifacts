// Bundle the same reviewed Markdown for Node and Workers. No filesystem reads at request time.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const text = readFileSync(new URL('../skills/hosted-artifacts/SKILL.md', import.meta.url), 'utf8');
const digest = 'sha256:' + createHash('sha256').update(text).digest('hex');
const description = JSON.parse(/^description: (.+)$/m.exec(text)[1]);
const [intro, ...parts] = text.split(/^## /m);
const guides = Object.fromEntries(parts.map(part => [part.split('\n')[0], part.slice(part.indexOf('\n')).trim()]));
if (!intro.startsWith('---\nname: hosted-artifacts\n') || Object.keys(guides).length !== parts.length) throw Error('Check skill name and headings');
const data = { description, digest, size: Buffer.byteLength(text), text, guides };
const file = new URL('../packages/host/src/core/mcp/hosted-guide.json', import.meta.url);
const output = JSON.stringify(data, null, 2) + '\n';
if (process.argv.includes('--check')) {
  if (readFileSync(file, 'utf8') !== output) throw Error('Run node planning/build-guide.mjs');
} else writeFileSync(file, output);
