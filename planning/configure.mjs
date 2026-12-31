// Run from any directory. No API calls or credentials. Start without public routes.
import { readFileSync, writeFileSync } from 'node:fs';
import { domainToASCII } from 'node:url';
const dir = new URL('../deploy/cloudflare/', import.meta.url);
const { CF_ACCOUNT_ID: account_id, OA_D1_ID: database_id, OA_CONTENT_ZONE: zone } = process.env;
if (!/^[0-9a-f]{32}$/.test(account_id ?? '') ||
    !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(database_id ?? ''))
  throw Error('Set CF_ACCOUNT_ID and OA_D1_ID for the target deployment.');
const same = process.argv.includes('--allow-same-site-pages');
if (same !== (zone === 'dioo.dev')) throw Error('Only dioo.dev requires explicit --allow-same-site-pages consent.');
if (!zone || domainToASCII(zone) !== zone || !/^([a-z0-9][a-z0-9-]*\.)+[a-z]{2,}$/.test(zone)
    || /\.dioo\.dev$/.test(zone)) throw Error('OA_CONTENT_ZONE must be a registered domain.');
const { OA_ACCESS_TEAM: team, OA_ACCESS_AUD: aud } = process.env;
if (!/^[a-z0-9-]+[.]cloudflareaccess[.]com$/.test(team ?? '') || !/^[a-f0-9]{64}$/.test(aud ?? ''))
  throw Error('Set OA_ACCESS_TEAM to the Access team hostname and OA_ACCESS_AUD to the library application audience.');
const template = readFileSync(new URL('wrangler.jsonc', dir), 'utf8');
const config = JSON.parse(template.replace(/^\s*\/\/.*$/gm, ''));
if (config.d1_databases.length !== 1 || config.d1_databases[0].binding !== 'DB') throw Error('Review upstream D1 changes.');
config.d1_databases[0].database_id = database_id;
Object.assign(config, {
  account_id, workers_dev: false, preview_urls: false, routes: [],
  vars: {
    ...(same ? {OA_CONTENT_SAME_SITE:'true', OA_SAME_SITE_PAGES:'true'} : {}),
    OA_APP_ORIGIN: 'https://artifacts.dioo.dev',
    OA_CONTENT_ORIGIN: 'https://{id}-oa.' + zone,
    OA_AUTH: JSON.stringify([{kind:'cloudflare-access',teamDomain:'https://' + team,aud}]), OA_SIGNUP: 'owners-only', OA_PUBLIC_ACCESS: 'false', OA_GUESTS: 'false',
    OA_SHARE_PEOPLE: 'none', OA_PAGE_NETWORK: 'self', OA_ACCESS_FRAMES: '1', OA_MCP_EVENTS: 'webhook', OA_MCP_SKILLS: '1', OA_MCP_ATTRIBUTION: '1'
  }
});
if (process.argv.includes('--routes-after-access')) {
  config.routes = [
    { pattern: 'artifacts.dioo.dev', custom_domain: true },
    { pattern: '*-oa.' + zone + '/*', zone_name: zone }
  ];
}
writeFileSync(new URL('wrangler.local.jsonc', dir), JSON.stringify(config, null, 2) + '\n', {flag:'wx',mode:0o600});
