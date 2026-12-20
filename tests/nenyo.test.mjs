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
    assert.ok(content.includes(`${m}.nenyo.africa`) || content.includes('.nenyo.africa'), `Subdomain missing in ${m}`);
    assert.ok(content.includes('storefrontEnabled: true'), `Storefront flag missing in ${m}`);
  }
});

test('subdomain & path registry covers all 12 independent verticals', () => {
  const regPath = path.join(root, 'src', 'apps', 'markets', 'registry.ts');
  assert.equal(fs.existsSync(regPath), true);
  const reg = fs.readFileSync(regPath, 'utf8');
  assert.ok(reg.includes('resolveActiveHostApp'));
  for (const m of expectedMarkets) {
    assert.ok(reg.includes(`./${m}`), `Registry missing import for ${m}`);
  }
});

test('SupplierStorefrontModal, EcosystemAppLauncher, and dataRepository exist', () => {
  assert.equal(fs.existsSync(path.join(root, 'src', 'apps', 'markets', 'SupplierStorefrontModal.tsx')), true);
  assert.equal(fs.existsSync(path.join(root, 'src', 'components', 'v6', 'EcosystemAppLauncher.tsx')), true);
  assert.equal(fs.existsSync(path.join(root, 'src', 'services', 'dataRepository.ts')), true);
});

test('App.tsx hides global bottom nav inside autonomous territorial & standalone market shells', () => {
  const app = fs.readFileSync(path.join(root, 'src', 'App.tsx'), 'utf8');
  assert.ok(app.includes("section !== 'territories' && !standaloneMarket"));
  assert.ok(app.includes('const [launcherOpen, setLauncherOpen]'));
  assert.ok(app.includes('const [standaloneMarket, setStandaloneMarket]'));
});

test('RLS hardening migration closes anonymous write policies', () => {
  const sqlPath = path.join(root, 'supabase', 'migrations', '20261220_nenyo_v17_1_rls_hardening.sql');
  assert.equal(fs.existsSync(sqlPath), true);
  const sql = fs.readFileSync(sqlPath, 'utf8');
  assert.ok(sql.includes("auth.role() = 'authenticated'"));
  assert.equal(sql.includes('with check (true)'), false);
});

test('wrangler.jsonc SPA fallback enabled and no public/_redirects conflict', () => {
  const wrangler = fs.readFileSync(path.join(root, 'wrangler.jsonc'), 'utf8');
  assert.ok(wrangler.includes('single-page-application'));
  assert.ok(wrangler.includes('./dist'));
  assert.equal(fs.existsSync(path.join(root, 'public', '_redirects')), false);
});

test('NENYO Product Encyclopedia v1 document is present', () => {
  const doc = path.join(root, 'NENYO_PRODUCT_ENCYCLOPEDIA_V1.md');
  assert.equal(fs.existsSync(doc), true);
  const txt = fs.readFileSync(doc, 'utf8');
  assert.ok(txt.includes('Alibaba.com'));
  assert.ok(txt.includes('Decidim'));
  assert.ok(txt.includes('Ushahidi'));
  assert.ok(txt.includes('DHIS2'));
});

test('tenantRouter.ts supports nenyo.africa and nenyo.com multi-subdomain routing', () => {
  const routerPath = path.join(root, 'src', 'services', 'tenantRouter.ts');
  assert.equal(fs.existsSync(routerPath), true);
  const code = fs.readFileSync(routerPath, 'utf8');
  assert.ok(code.includes('nenyo.africa'));
  assert.ok(code.includes('nenyo.com'));
  assert.ok(code.includes('buildCanonicalSubdomainUrl'));
  assert.ok(code.includes('resolveTenantFromLocation'));
});

test('Cloudflare multi-subdomain architecture guide and CI workflow exist', () => {
  assert.equal(fs.existsSync(path.join(root, 'CLOUDFLARE_MULTI_SUBDOMAIN_ARCHITECTURE.md')), true);
  assert.equal(fs.existsSync(path.join(root, '.github', 'workflows', 'ci.yml')), true);
});

test('TwelveMarketplacesHub has no undefined setRequestTarget regression', () => {
  const hub = fs.readFileSync(path.join(root, 'src', 'components', 'v6', 'TwelveMarketplacesHub.tsx'), 'utf8');
  assert.equal(hub.includes('setRequestTarget('), false);
  assert.ok(hub.includes('setRfqItem(target);'));
});
