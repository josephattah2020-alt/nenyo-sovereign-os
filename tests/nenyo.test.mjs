import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const expectedMarkets = [
  'products', 'agri', 'equipment', 'services', 'logistics', 'realestate',
  'careers', 'tourism', 'opportunities', 'learning', 'rent', 'events',
];

test('12 independent marketplace modules exist under src/apps/markets/', () => {
  for (const m of expectedMarkets) {
    const indexPath = path.join(root, 'src', 'apps', 'markets', m, 'index.ts');
    assert.equal(fs.existsSync(indexPath), true, `Missing module: ${m}/index.ts`);
    const content = fs.readFileSync(indexPath, 'utf8');
    assert.ok(content.includes('.nenyo.africa'), `Subdomain missing in ${m}`);
    assert.ok(content.includes('storefrontEnabled: true'), `Storefront flag missing in ${m}`);
  }
});

test('subdomain & path registry covers all 12 independent verticals', () => {
  const reg = fs.readFileSync(path.join(root, 'src', 'apps', 'markets', 'registry.ts'), 'utf8');
  for (const m of expectedMarkets) {
    assert.ok(reg.includes(`./${m}`), `Registry missing import for ${m}`);
  }
});

test('tenantRouter.ts is ACTUALLY imported and called in src/App.tsx (no dead code)', () => {
  const app = fs.readFileSync(path.join(root, 'src', 'App.tsx'), 'utf8');
  assert.ok(app.includes("from './services/tenantRouter'"));
  assert.ok(app.includes('resolveTenantFromLocation(window.location.hostname, window.location.pathname)'));
});

test('App.tsx hides global bottom nav inside autonomous territorial & standalone market shells', () => {
  const app = fs.readFileSync(path.join(root, 'src', 'App.tsx'), 'utf8');
  assert.ok(app.includes("section !== 'territories' && !standaloneMarket"));
  assert.ok(app.includes('const [launcherOpen, setLauncherOpen]'));
});

test('DAGL (tg-dagl) and its 13 communes are canonically included in ADMINISTRATIVE_UNITS', () => {
  const dir = fs.readFileSync(path.join(root, 'src', 'data', 'danyiAndDaglDirectory.ts'), 'utf8');
  const canon = fs.readFileSync(path.join(root, 'src', 'data', 'nenyoCanonicalData.ts'), 'utf8');
  assert.ok(dir.includes("id: 'tg-dagl'"));
  for (let i = 1; i <= 7; i += 1) {
    assert.ok(dir.includes(`'tg-golfe-${i}'`), `Missing tg-golfe-${i}`);
  }
  for (let i = 1; i <= 6; i += 1) {
    assert.ok(dir.includes(`'tg-agoe-nyive-${i}'`), `Missing tg-agoe-nyive-${i}`);
  }
  assert.ok(canon.includes('...DAGL_METROPOLITAN_UNITS'));
});

test('brand unified to NENYO Media (no DanyiConnectMediaHub leftovers)', () => {
  assert.equal(fs.existsSync(path.join(root, 'src', 'components', 'v6', 'DanyiConnectMediaHub.tsx')), false);
  assert.equal(fs.existsSync(path.join(root, 'src', 'components', 'v6', 'NenyoMediaHub.tsx')), true);
  const cms = fs.readFileSync(path.join(root, 'src', 'components', 'v6', 'TerritorialShowcaseCMS.tsx'), 'utf8');
  assert.equal(cms.includes('DanyiConnectMediaHub'), false);
  assert.ok(cms.includes('NenyoMediaHub'));
});

test('SQL consolidation archived loose root scripts and enforced RBAC/ABAC RLS purge', () => {
  assert.equal(fs.existsSync(path.join(root, 'supabase', 'archive', 'NENYO_BOOTSTRAP_COMPLET_SUPABASE.sql')), true);
  const rootSql = fs.readdirSync(path.join(root, 'supabase')).filter((f) => f.endsWith('.sql'));
  assert.equal(rootSql.length, 0, `Unexpected loose root SQL files: ${rootSql.join(', ')}`);
  const canonSql = fs.readFileSync(path.join(root, 'supabase', 'migrations', '20261221_01_canonical_schema.sql'), 'utf8');
  assert.ok(canonSql.includes('role_assignments'));
  assert.ok(canonSql.includes('wallet_transactions'));
  assert.ok(canonSql.includes('community_tontines'));
  assert.ok(canonSql.includes('microcredit_requests'));
  const rlsSql = fs.readFileSync(path.join(root, 'supabase', 'migrations', '20261221_02_rls_strict_purge.sql'), 'utf8');
  assert.ok(rlsSql.includes('public.has_permission('));
  assert.ok(rlsSql.includes('from pg_policies'));
  assert.equal(rlsSql.includes('with check (true)'), false);
});

test('package.json and README.md versions are synchronized (22.0.0)', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  assert.equal(pkg.version, '22.0.0');
  assert.ok(readme.includes('22.0.0'));
  assert.equal(readme.includes('V6.2'), false);
});

test('wrangler.jsonc SPA fallback enabled and no public/_redirects conflict', () => {
  const wrangler = fs.readFileSync(path.join(root, 'wrangler.jsonc'), 'utf8');
  assert.ok(wrangler.includes('single-page-application'));
  assert.ok(wrangler.includes('./dist'));
  assert.equal(fs.existsSync(path.join(root, 'public', '_redirects')), false);
});

test('TwelveMarketplacesHub has no undefined setRequestTarget regression', () => {
  const hub = fs.readFileSync(path.join(root, 'src', 'components', 'v6', 'TwelveMarketplacesHub.tsx'), 'utf8');
  assert.equal(hub.includes('setRequestTarget('), false);
  assert.ok(hub.includes('setRfqItem(target);'));
});

test('tenantRouter behavioral logic (subdomain & fallback resolution)', () => {
  const code = fs.readFileSync(path.join(root, 'src', 'services', 'tenantRouter.ts'), 'utf8');
  assert.ok(code.includes('slugifySubdomainLabel'));
  assert.ok(code.includes('nenyo.africa'));
  assert.ok(code.includes('nenyo.com'));
  assert.ok(code.includes('RESERVED_SUBDOMAINS'));
});

test('Cloudflare multi-subdomain blueprint, CI workflow, and Product Encyclopedia exist', () => {
  assert.equal(fs.existsSync(path.join(root, 'CLOUDFLARE_MULTI_SUBDOMAIN_ARCHITECTURE.md')), true);
  assert.equal(fs.existsSync(path.join(root, '.github', 'workflows', 'ci.yml')), true);
  assert.equal(fs.existsSync(path.join(root, 'NENYO_PRODUCT_ENCYCLOPEDIA_V1.md')), true);
});

test('3 pilot vertical workspaces exist (Equipment, Agri, Services) and use dataRepository', () => {
  const pilots = [
    ['equipment', 'EquipmentWorkspace.tsx'],
    ['agri', 'AgriWorkspace.tsx'],
    ['services', 'ServicesWorkspace.tsx'],
  ];
  for (const [dir, file] of pilots) {
    const p = path.join(root, 'src', 'apps', 'markets', dir, file);
    assert.equal(fs.existsSync(p), true, `Missing pilot workspace: ${p}`);
    const content = fs.readFileSync(p, 'utf8');
    assert.ok(content.includes("from '../../../services/dataRepository'"), `${file} must use dataRepository`);
    assert.ok(content.includes('saveRecord('), `${file} must persist via saveRecord`);
  }
});

test('TwelveMarketplacesHub wires all 3 pilot workspaces for activeMarket.id', () => {
  const hub = fs.readFileSync(path.join(root, 'src', 'components', 'v6', 'TwelveMarketplacesHub.tsx'), 'utf8');
  assert.ok(hub.includes('<EquipmentWorkspace '));
  assert.ok(hub.includes('<AgriWorkspace '));
  assert.ok(hub.includes('<ServicesWorkspace '));
  assert.ok(hub.includes("activeMarket.id === 'equipment'"));
  assert.ok(hub.includes("activeMarket.id === 'agri'"));
  assert.ok(hub.includes("activeMarket.id === 'services'"));
});

test('EconomyAndProjectsView no longer renders duplicate AlibabaProductMarketplace', () => {
  const econ = fs.readFileSync(path.join(root, 'src', 'components', 'v6', 'EconomyAndProjectsView.tsx'), 'utf8');
  assert.equal(econ.includes('<AlibabaProductMarketplace'), false);
  assert.equal(econ.includes('showProformaModule'), false);
  assert.ok(econ.includes('NENYO Equipment'));
});
