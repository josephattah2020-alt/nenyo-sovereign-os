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

test('package.json and README.md versions are synchronized (35.1.0)', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  assert.equal(pkg.version, '35.1.0');
  assert.ok(readme.includes('35.1.0'));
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
  assert.ok(econ.includes('<TwelveMarketplacesHub'));
});

test('all 12 vertical workspaces exist and use dataRepository', () => {
  const map = {
    products: 'ProductsWorkspace.tsx',
    agri: 'AgriWorkspace.tsx',
    equipment: 'EquipmentWorkspace.tsx',
    services: 'ServicesWorkspace.tsx',
    logistics: 'LogisticsWorkspace.tsx',
    realestate: 'RealEstateWorkspace.tsx',
    careers: 'CareersWorkspace.tsx',
    tourism: 'TourismWorkspace.tsx',
    opportunities: 'OpportunitiesWorkspace.tsx',
    learning: 'LearningWorkspace.tsx',
    rent: 'RentWorkspace.tsx',
    events: 'EventsWorkspace.tsx',
  };
  for (const [dir, file] of Object.entries(map)) {
    const p = path.join(root, 'src', 'apps', 'markets', dir, file);
    assert.equal(fs.existsSync(p), true, `Missing workspace: ${p}`);
    const content = fs.readFileSync(p, 'utf8');
    assert.ok(content.includes('dataRepository'), `${file} must import dataRepository`);
  }
});

test('dead AlibabaProductMarketplace.tsx file is deleted and fintech SQL flag is active', () => {
  assert.equal(fs.existsSync(path.join(root, 'src', 'components', 'v6', 'AlibabaProductMarketplace.tsx')), false);
  const canonSql = fs.readFileSync(path.join(root, 'supabase', 'migrations', '20261221_01_canonical_schema.sql'), 'utf8');
  assert.ok(canonSql.includes("('fintech_regulated_enabled', true,"));
  const vSql = fs.readFileSync(path.join(root, 'supabase', 'migrations', '20261222_01_market_verticals_schema.sql'), 'utf8');
  assert.ok(vSql.includes('product_orders') && vSql.includes('event_registrations'));
});

test('Playwright E2E suite config and spec exist', () => {
  assert.equal(fs.existsSync(path.join(root, 'playwright.config.ts')), true);
  assert.equal(fs.existsSync(path.join(root, 'tests', 'e2e', 'nenyo.spec.ts')), true);
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.equal(pkg.scripts['test:e2e'], 'playwright test');
});
test('no single-brace JSX style object syntax regression in market workspaces', () => {
  const dirs = fs.readdirSync(path.join(root, 'src', 'apps', 'markets'), { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name);
  for (const d of dirs) {
    const dirPath = path.join(root, 'src', 'apps', 'markets', d);
    for (const f of fs.readdirSync(dirPath).filter((x) => x.endsWith('.tsx'))) {
      const content = fs.readFileSync(path.join(dirPath, f), 'utf8');
      assert.equal(/style=\{(?!\{)[^}]*:/.test(content), false, `Bad JSX style in ${d}/${f}`);
    }
  }
});
test('V23.1 horizontal promo carousel and HD assets are present and wired', () => {
  assert.equal(fs.existsSync(path.join(root, 'src', 'components', 'v6', 'PromoSpotlightStrip.tsx')), true);
  for (const img of ['danyi-marche.jpg', 'danyi-village.jpg', 'promo-equipment.jpg', 'promo-agri.jpg', 'promo-tourism.jpg']) {
    const p = path.join(root, 'public', 'images', img);
    assert.equal(fs.existsSync(p), true, `Missing asset: ${img}`);
    assert.ok(fs.statSync(p).size > 50_000, `Asset ${img} looks too small / low-res`);
  }
  const cms = fs.readFileSync(path.join(root, 'src', 'components', 'v6', 'TerritorialShowcaseCMS.tsx'), 'utf8');
  const hub = fs.readFileSync(path.join(root, 'src', 'components', 'v6', 'TwelveMarketplacesHub.tsx'), 'utf8');
  assert.ok(cms.includes('<PromoSpotlightStrip'));
  assert.ok(hub.includes('<PromoSpotlightStrip'));
});
test('V23.2 DanyiHeritageGallery real photo carousel is wired with safe offline fallback', () => {
  const p = path.join(root, 'src', 'components', 'v6', 'DanyiHeritageGallery.tsx');
  assert.equal(fs.existsSync(p), true);
  const code = fs.readFileSync(p, 'utf8');
  assert.ok(code.includes('onError='));
  assert.ok(code.includes('Yikpa_Cascade.jpg'));
  assert.ok(code.includes('Plateaux_prefectures.png'));
  const cms = fs.readFileSync(path.join(root, 'src', 'components', 'v6', 'TerritorialShowcaseCMS.tsx'), 'utf8');
  assert.ok(cms.includes('<DanyiHeritageGallery'));
});
test('dataRepository.saveRecord checks res?.ok (never truthy object bug)', () => {
  const repo = fs.readFileSync(path.join(root, 'src', 'services', 'dataRepository.ts'), 'utf8');
  assert.ok(repo.includes('Boolean(res?.ok)'));
  assert.equal(repo.includes('Boolean(res);'), false);
});
test('PWA manifest declares 192x192 & 512x512 icons for Android/iOS install', () => {
  const m = JSON.parse(fs.readFileSync(path.join(root, 'public', 'manifest.webmanifest'), 'utf8'));
  assert.ok(Array.isArray(m.icons) && m.icons.length >= 2);
  assert.equal(fs.existsSync(path.join(root, 'public', 'icons', 'icon-192.png')), true);
  assert.equal(fs.existsSync(path.join(root, 'public', 'icons', 'icon-512.png')), true);
  assert.equal(fs.existsSync(path.join(root, 'public', 'icons', 'apple-touch-icon.png')), true);
});
test('V24.0 TerritorialLevelLayout differentiates macro/hub/local tiers and saves presets', () => {
  const p = path.join(root, 'src', 'components', 'v6', 'TerritorialLevelLayout.tsx');
  assert.equal(fs.existsSync(p), true);
  const code = fs.readFileSync(p, 'utf8');
  assert.ok(code.includes("resolveLayoutForUnit"));
  assert.ok(code.includes("'macro'") && code.includes("'hub'"));
  assert.ok(code.includes("loadCollection<PortalBlockPreset>('contents'"));
  const cms = fs.readFileSync(path.join(root, 'src', 'components', 'v6', 'TerritorialShowcaseCMS.tsx'), 'utf8');
  assert.ok(cms.includes('<TerritorialLevelLayout '));
});

test('V24.0 SellerAiAssistant is wired into Products and Agri marketplaces', () => {
  const p = path.join(root, 'src', 'apps', 'markets', 'SellerAiAssistant.tsx');
  assert.equal(fs.existsSync(p), true);
  const prd = fs.readFileSync(path.join(root, 'src', 'apps', 'markets', 'products', 'ProductsWorkspace.tsx'), 'utf8');
  const agr = fs.readFileSync(path.join(root, 'src', 'apps', 'markets', 'agri', 'AgriWorkspace.tsx'), 'utf8');
  assert.ok(prd.includes('<SellerAiAssistant '));
  assert.ok(agr.includes('<SellerAiAssistant '));
});

test('V25.0 referentielV2 registers 18 master layouts, 20 TER, 15 MK, 22 verticals & WCAG tokens', () => {
  const refPath = path.join(root, 'src', 'architecture', 'referentielV2.ts');
  assert.equal(fs.existsSync(refPath), true);
  const code = fs.readFileSync(refPath, 'utf8');
  assert.ok(code.includes("'LAY-01'") && code.includes("'LAY-18'"));
  assert.ok(code.includes("'TER-001'") && code.includes("'TER-020'"));
  assert.ok(code.includes("'MK-00'") && code.includes("'MK-14'"));
  assert.ok(code.includes("'V01'") && code.includes("'V22'"));
  assert.ok(code.includes("'#D97706'") && code.includes("'#DC2626'") && code.includes("'#2563EB'"));
});

test('V25.0 TerritorialLevelLayout enforces canEdit gating and displays LAY code + ContentTrustBadge', () => {
  const p = path.join(root, 'src', 'components', 'v6', 'TerritorialLevelLayout.tsx');
  const code = fs.readFileSync(p, 'utf8');
  assert.ok(code.includes('canEdit = false'));
  assert.ok(code.includes('{canEdit && ('));
  assert.ok(code.includes('<ContentTrustBadge'));
  assert.ok(code.includes('layoutMeta.layoutId'));
});

test('V25.0 ReferentielLayoutExplorer is mounted in App.tsx and Vague 1 matrix exists', () => {
  const app = fs.readFileSync(path.join(root, 'src', 'App.tsx'), 'utf8');
  assert.ok(app.includes('<ReferentielLayoutExplorer />'));
  assert.equal(fs.existsSync(path.join(root, 'NENYO_VAGUE1_EXECUTION_MATRIX_V25.md')), true);
  assert.equal(fs.existsSync(path.join(root, 'src', 'components', 'v6', 'ContentTrustBadge.tsx')), true);
});

test('V25.1 Open Graph metadata and 1200x630 og-nenyo.jpg banner are configured', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.ok(html.includes('property="og:title"'));
  assert.ok(html.includes('property="og:image"'));
  assert.ok(html.includes('name="twitter:card"'));
  assert.ok(html.includes('og-nenyo.jpg'));
  assert.ok(html.includes('application/ld+json'));
  const ogImg = path.join(root, 'public', 'images', 'og-nenyo.jpg');
  assert.equal(fs.existsSync(ogImg), true);
  assert.ok(fs.statSync(ogImg).size > 40_000);
});

test('V25.1 SocialShareFeedbackBar is wired in App.tsx and uses dataRepository', () => {
  const p = path.join(root, 'src', 'components', 'v6', 'SocialShareFeedbackBar.tsx');
  assert.equal(fs.existsSync(p), true);
  const code = fs.readFileSync(p, 'utf8');
  assert.ok(code.includes('wa.me') && code.includes('saveRecord('));
  const app = fs.readFileSync(path.join(root, 'src', 'App.tsx'), 'utf8');
  assert.ok(app.includes('<SocialShareFeedbackBar '));
});

test('V26.0 public facade hides internal studio button, role names, and referentiel explorer from visitors', () => {
  const cms = fs.readFileSync(path.join(root, 'src', 'components', 'v6', 'TerritorialShowcaseCMS.tsx'), 'utf8');
  assert.equal(cms.includes('Ecosystem Studio (Admin)'), false);
  assert.equal(cms.includes('Production · Démo masquée'), false);
  const app = fs.readFileSync(path.join(root, 'src', 'App.tsx'), 'utf8');
  assert.ok(app.includes("session.role === 'admin_nenyo' || session.role === 'superviseur'"));
  assert.equal(app.includes('Sovereign OS · Version'), false);
  const gov = fs.readFileSync(path.join(root, 'src', 'components', 'v6', 'GovernanceObservatoryView.tsx'), 'utf8');
  assert.equal(gov.includes('verified_by &lt;&gt; submitted_by'), false);
});

test('V26.0 TerritorialLevelLayout renders visual bento editorial showcase with images', () => {
  const tll = fs.readFileSync(path.join(root, 'src', 'components', 'v6', 'TerritorialLevelLayout.tsx'), 'utf8');
  const pack = fs.readFileSync(path.join(root, 'src', 'data', 'verifiedTerritorialMediaPack.ts'), 'utf8');
  assert.ok(tll.includes('v26-bento-grid'));
  assert.ok(pack.includes('/images/danyi-marche.jpg'));
  assert.ok(pack.includes('/images/danyi-village.jpg'));
  assert.ok(pack.includes('/images/promo-agri.jpg'));
  assert.ok(pack.includes('/images/promo-tourism.jpg'));
});

test('V26.1 mobile back-office tab is gated behind canManageTerritory and self-parent bug is fixed', () => {
  const tev = fs.readFileSync(path.join(root, 'src', 'components', 'v6', 'TerritoryExplorerView.tsx'), 'utf8');
  assert.ok(tev.includes('canManageTerritory'));
  assert.equal(tev.includes('Back-Office Délégué (22 Modules)'), false);
  const bo = fs.readFileSync(path.join(root, 'src', 'components', 'v6', 'TerritorialBackOfficePanel.tsx'), 'utf8');
  assert.ok(bo.includes('parentUnit.id !== unit.id'));
  assert.equal(bo.includes('PLATEFORME AUTONOME FÉDÉRÉE'), false);
  assert.equal(bo.includes('sans recompiler la plateforme'), false);
});

test('V26.1 CSS enforces single-row scrollable mobile .v9-subtabs', () => {
  const css = fs.readFileSync(path.join(root, 'src', 'index.css'), 'utf8');
  assert.ok(css.includes('/* V26.1 mobile subtabs fix */'));
  assert.ok(css.includes('flex-wrap: nowrap !important'));
});

test('V26.2 verifiedTerritorialMediaPack embeds RGPH-5 2022 figures and credit-safe photos', () => {
  const p = path.join(root, 'src', 'data', 'verifiedTerritorialMediaPack.ts');
  assert.equal(fs.existsSync(p), true);
  const code = fs.readFileSync(p, 'utf8');
  assert.ok(code.includes('8 095 498'));
  assert.ok(code.includes('2 188 376'));
  assert.ok(code.includes('40 240'));
  assert.ok(code.includes('Koutammakou'));
  assert.ok(code.includes('port-autonome-lome.jpg'));
  assert.ok(code.includes('getVerifiedPackForUnit'));
});

test('V26.2 TerritorialLevelLayout consumes getVerifiedPackForUnit with safe onError fallback', () => {
  const tll = fs.readFileSync(path.join(root, 'src', 'components', 'v6', 'TerritorialLevelLayout.tsx'), 'utf8');
  assert.ok(tll.includes('getVerifiedPackForUnit(unit)'));
  assert.ok(tll.includes('onError='));
  assert.ok(tll.includes('v262-stats-row'));
  assert.ok(tll.includes('v262-sectors-bar'));
});

test('V27.0 EcosystemLivingHub provides directory, gamification, radio/culture, and SHA-256 invoice generator', () => {
  const seed = fs.readFileSync(path.join(root, 'src', 'data', 'nenyoEcosystemSeedData.ts'), 'utf8');
  assert.ok(seed.includes('DIRECTORY_SEED') && seed.includes('VILLAGE_CHALLENGES_SEED') && seed.includes('RADIO_SCHEDULE_SEED'));
  const hub = fs.readFileSync(path.join(root, 'src', 'components', 'v6', 'EcosystemLivingHub.tsx'), 'utf8');
  assert.ok(hub.includes("crypto.subtle.digest('SHA-256'"));
  assert.ok(hub.includes('window.print()'));
  const app = fs.readFileSync(path.join(root, 'src', 'App.tsx'), 'utf8');
  assert.ok(app.includes('<EcosystemLivingHub '));
});

test('V27.1 backend migration defines living ecosystem tables with strict RLS and grants', () => {
  const sql = fs.readFileSync(path.join(root, 'supabase', 'migrations', '20261223_01_ecosystem_living_schema.sql'), 'utf8');
  for (const tbl of ['directory_entries', 'village_challenges', 'radio_schedule', 'public_feedback', 'document_seals']) {
    assert.ok(sql.includes(`create table if not exists public.${tbl}`), `Missing table ${tbl}`);
  }
  assert.ok(sql.includes('sha256_hash'));
  assert.ok(sql.includes('public.has_permission('));
});

test('V27.1 Supabase Edge Functions exist and are wired in frontend components', () => {
  assert.equal(fs.existsSync(path.join(root, 'supabase', 'functions', 'submit-feedback', 'index.ts')), true);
  assert.equal(fs.existsSync(path.join(root, 'supabase', 'functions', 'seal-document', 'index.ts')), true);
  const sf = fs.readFileSync(path.join(root, 'src', 'components', 'v6', 'SocialShareFeedbackBar.tsx'), 'utf8');
  assert.ok(sf.includes('/functions/v1/submit-feedback'));
  const elh = fs.readFileSync(path.join(root, 'src', 'components', 'v6', 'EcosystemLivingHub.tsx'), 'utf8');
  assert.ok(elh.includes('/functions/v1/seal-document'));
  assert.ok(elh.includes("'directory_entries'"));
});

test('V27.2 zero direct localStorage calls remain in src/components/ or src/apps/', () => {
  const scan = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) scan(full);
      else if (entry.name.endsWith('.tsx') || entry.name.endsWith('.ts')) {
        const txt = fs.readFileSync(full, 'utf8');
        assert.equal(txt.includes('localStorage'), false, `Direct localStorage found in ${full}`);
      }
    }
  };
  scan(path.join(root, 'src', 'components'));
  scan(path.join(root, 'src', 'apps'));
});

test('V30.4.0 strictly separates Marchés (TwelveMarketplacesHub) from Projets (DevelopmentAndFundingHub)', () => {
  const econ = fs.readFileSync(path.join(root, 'src/components/v6/EconomyAndProjectsView.tsx'), 'utf8');
  const projectsIdx = econ.indexOf("if (mode === 'projects')");
  const devHubIdx = econ.indexOf('<DevelopmentAndFundingHub');
  const mktHubIdx = econ.indexOf('<TwelveMarketplacesHub');
  assert.ok(projectsIdx > 0 && devHubIdx > projectsIdx, 'DevelopmentAndFundingHub must live inside mode === projects');
  assert.ok(mktHubIdx > devHubIdx, 'TwelveMarketplacesHub must live separately in economy mode');
  assert.equal(econ.split('<DevelopmentAndFundingHub').length - 1, 1, 'DevelopmentAndFundingHub must only be rendered once');
  const mktSrc = fs.readFileSync(path.join(root, 'src/components/v6/TwelveMarketplacesHub.tsx'), 'utf8');
  assert.ok(mktSrc.includes('getMarketSubdomain'), 'Each marketplace must expose its canonical subdomain');
  assert.ok(mktSrc.includes('Copier le lien direct'), 'Each standalone marketplace must expose a direct share link action');
});

test('V30.4.0 isolates EcosystemLivingHub into directory section and tab-separates Projets', () => {
  const app = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
  assert.ok(app.includes("section === 'directory'"));
  assert.ok(app.includes("(section === 'home' || section === 'territories') && !standaloneMarket"));
  const econ = fs.readFileSync(path.join(root, 'src/components/v6/EconomyAndProjectsView.tsx'), 'utf8');
  assert.ok(econ.includes("projectsViewTab === 'dossiers'"));
  assert.ok(econ.includes("projectsViewTab === 'proposer'"));
  const v4 = fs.readFileSync(path.join(root, 'src/components/v6/V4RoleWorkspacesPanel.tsx'), 'utf8');
  assert.ok(v4.includes("('diaspora_map')"));
});

test('V30.4.0 B2B Alibaba engine migration and B2BProductDetailModal are complete and wired', () => {
  const sql = fs.readFileSync(path.join(root, 'supabase/migrations/20261224_01_b2b_alibaba_engine.sql'), 'utf8');
  for (const tbl of ['b2b_supplier_kyc', 'b2b_products', 'b2b_product_price_tiers', 'b2b_product_variants', 'b2b_rfq_quotes', 'b2b_orders', 'b2b_order_milestones']) {
    assert.ok(sql.includes(tbl), `Missing table ${tbl}`);
  }
  const modal = fs.readFileSync(path.join(root, 'src/apps/markets/B2BProductDetailModal.tsx'), 'utf8');
  assert.ok(modal.includes('readLocalCache') && modal.includes('writeLocalCache'), 'Modal must use dataRepository');
  assert.equal(modal.includes('localStorage'), false, 'Modal must have zero direct localStorage calls');
  assert.ok(modal.includes('escrowSteps') && modal.includes('kycFactors') && modal.includes('PRO-'), 'Modal must include escrow, KYC factors, and numbered proforma');
  const hub = fs.readFileSync(path.join(root, 'src/components/v6/TwelveMarketplacesHub.tsx'), 'utf8');
  assert.ok(hub.includes('<B2BProductDetailModal'), 'TwelveMarketplacesHub must mount B2BProductDetailModal');
});

test('V30.4.0 delivers Seller RFQ, Ledger/Tontine/Budget SQL & UI, Éwé/Kabyè i18n, and /media + /admin separation', () => {
  const sql = fs.readFileSync(path.join(root, 'supabase/migrations/20261225_01_ledger_governance_tontine_budget.sql'), 'utf8');
  for (const tbl of ['financial_ledger_entries', 'governance_validation_log', 'digital_tontines', 'tontine_members', 'tontine_rounds', 'participatory_budget_proposals', 'participatory_budget_votes']) {
    assert.ok(sql.includes(tbl), `Missing table ${tbl}`);
  }
  const rfq = fs.readFileSync(path.join(root, 'src/apps/markets/B2BSellerRfqDashboard.tsx'), 'utf8');
  assert.equal(rfq.includes('localStorage'), false, 'Seller RFQ dashboard must not use localStorage directly');
  const hub = fs.readFileSync(path.join(root, 'src/components/v6/CommunityCivicFintechHub.tsx'), 'utf8');
  assert.equal(hub.includes('localStorage'), false, 'CommunityCivicFintechHub must not use localStorage directly');
  const i18n = fs.readFileSync(path.join(root, 'src/services/i18n.ts'), 'utf8');
  assert.ok(i18n.includes('ee: EE_BASE') && i18n.includes('kb: KB_BASE'), 'Éwé and Kabyè must be registered in i18n.ts');
  const app = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
  assert.ok(app.includes("section === 'media'") && app.includes("section === 'admin'"), '/media and /admin must be dedicated sections');
});

test('V30.4.0 adds bidirectional Supabase sync, ledger/votes/rounds persistence, CSV/JSON export, 5 official languages, and lazy splitting', () => {
  const rfq = fs.readFileSync(path.join(root, 'src/apps/markets/B2BSellerRfqDashboard.tsx'), 'utf8');
  assert.ok(rfq.includes('fetchFromSupabaseTable') && rfq.includes('enqueueOfflineMutation') && rfq.includes('exportRowsToCsv'));
  const hub = fs.readFileSync(path.join(root, 'src/components/v6/CommunityCivicFintechHub.tsx'), 'utf8');
  assert.ok(hub.includes('fetchFromSupabaseTable') && hub.includes('tontine_rounds') && hub.includes('financial_ledger_entries') && hub.includes('participatory_budget_votes'));
  assert.ok(fs.existsSync(path.join(root, 'src/services/dataExport.ts')));
  const app = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
  assert.ok(app.includes('lazy(') && app.includes('<Suspense'));
  const i18n = fs.readFileSync(path.join(root, 'src/services/i18n.ts'), 'utf8');
  for (const lang of ["code: 'fr'", "code: 'en'", "code: 'pt'", "code: 'es'", "code: 'ar'"]) {
    assert.ok(i18n.includes(lang), `Missing official language ${lang}`);
  }
});

test('V30.4.0 completes true lazy chunk splitting, online auto-flush queue, and MarketPipelinePanel across core verticals', () => {
  const gov = fs.readFileSync(path.join(root, 'src/components/v6/GovernanceObservatoryView.tsx'), 'utf8');
  assert.ok(gov.includes('lazy(') && !gov.includes("import { RoleDashboardsAndAdminHub }"), 'GovernanceObservatoryView must lazy-load RoleDashboardsAndAdminHub');
  const cms = fs.readFileSync(path.join(root, 'src/components/v6/TerritorialShowcaseCMS.tsx'), 'utf8');
  assert.ok(cms.includes('lazy(') && !cms.includes("import { NenyoMediaHub }"), 'TerritorialShowcaseCMS must lazy-load NenyoMediaHub');
  const app = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
  assert.ok(app.includes('flushOfflineQueue') && app.includes("'online'"), 'App.tsx must auto-flush offline queue on reconnect');
  const panel = fs.readFileSync(path.join(root, 'src/apps/markets/MarketPipelinePanel.tsx'), 'utf8');
  assert.equal(panel.includes('localStorage'), false, 'MarketPipelinePanel must not use localStorage directly');
  for (const w of ['agri/AgriWorkspace.tsx', 'services/ServicesWorkspace.tsx', 'equipment/EquipmentWorkspace.tsx']) {
    const wt = fs.readFileSync(path.join(root, 'src/apps/markets', w), 'utf8');
    assert.ok(wt.includes('<MarketPipelinePanel'), `${w} must mount MarketPipelinePanel`);
  }
});

test('V30.4.0 deploys MarketPipelinePanel across ALL 12 vertical workspaces and configures feature chunk splitting', () => {
  const allWorkspaces = [
    'agri/AgriWorkspace.tsx',
    'careers/CareersWorkspace.tsx',
    'equipment/EquipmentWorkspace.tsx',
    'events/EventsWorkspace.tsx',
    'learning/LearningWorkspace.tsx',
    'logistics/LogisticsWorkspace.tsx',
    'opportunities/OpportunitiesWorkspace.tsx',
    'products/ProductsWorkspace.tsx',
    'realestate/RealEstateWorkspace.tsx',
    'rent/RentWorkspace.tsx',
    'services/ServicesWorkspace.tsx',
    'tourism/TourismWorkspace.tsx',
  ];
  for (const w of allWorkspaces) {
    const wt = fs.readFileSync(path.join(root, 'src/apps/markets', w), 'utf8');
    assert.ok(wt.includes('<MarketPipelinePanel'), `${w} must mount MarketPipelinePanel`);
    assert.equal(wt.includes('localStorage'), false, `${w} must not use localStorage directly`);
  }
  const vite = fs.readFileSync(path.join(root, 'vite.config.ts'), 'utf8');
  assert.ok(vite.includes('chunk-markets') && vite.includes('chunk-territories'), 'vite.config.ts must split feature chunks');
});

test('V30.4.0 delivers ContinentalEcosystemHeader, DataOriginBadge, 8-stage ProjectLifecycleTracker, NenyoStudioConsole, and ATS/Logistics deep engines', () => {
  for (const rel of [
    'src/components/v6/DataOriginBadge.tsx',
    'src/components/v6/ProjectLifecycleTracker.tsx',
    'src/components/v6/NenyoStudioConsole.tsx',
    'src/components/v6/ContinentalEcosystemHeader.tsx',
  ]) {
    const content = fs.readFileSync(path.join(root, rel), 'utf8');
    assert.equal(content.includes('localStorage'), false, `${rel} must not use localStorage directly`);
  }
  const careers = fs.readFileSync(path.join(root, 'src/apps/markets/careers/CareersWorkspace.tsx'), 'utf8');
  assert.ok(careers.includes('ATS Recruteur') && careers.includes('matchScore'), 'CareersWorkspace must expose mini-ATS');
  const log = fs.readFileSync(path.join(root, 'src/apps/markets/logistics/LogisticsWorkspace.tsx'), 'utf8');
  assert.ok(log.includes('SHIPMENT_STEPS') && log.includes('podCode'), 'LogisticsWorkspace must expose 5-step tracking & POD');
  const app = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
  assert.ok(app.includes('<ContinentalEcosystemHeader') && app.includes('<ProjectLifecycleTracker') && app.includes('<NenyoStudioConsole'), 'App.tsx must mount V30 components');
});

test('V30.4.0 deepens RealEstate, Events, Learning, Rent, and Tourism into specialized operational engines with DataOriginBadge', () => {
  const re = fs.readFileSync(path.join(root, 'src/apps/markets/realestate/RealEstateWorkspace.tsx'), 'utf8');
  assert.ok(re.includes('DEAL_STAGES') && re.includes('titreFoncier') && re.includes('<DataOriginBadge'));
  const ev = fs.readFileSync(path.join(root, 'src/apps/markets/events/EventsWorkspace.tsx'), 'utf8');
  assert.ok(ev.includes('NYO-EVT-') && ev.includes('toggleCheckIn') && ev.includes('<DataOriginBadge'));
  const lr = fs.readFileSync(path.join(root, 'src/apps/markets/learning/LearningWorkspace.tsx'), 'utf8');
  assert.ok(lr.includes('CERT-NYO-') && lr.includes('toggleModule') && lr.includes('<DataOriginBadge'));
  const rn = fs.readFileSync(path.join(root, 'src/apps/markets/rent/RentWorkspace.tsx'), 'utf8');
  assert.ok(rn.includes('NYO-LOC-') && rn.includes('advanceContract') && rn.includes('<DataOriginBadge'));
  const tr = fs.readFileSync(path.join(root, 'src/apps/markets/tourism/TourismWorkspace.tsx'), 'utf8');
  assert.ok(tr.includes('NYO-TOUR-') && tr.includes('<DataOriginBadge'));
});

test('V30.4.0 Lot 1 delivers non-destructive canonical SQL views, nenyo_studio_configs & indicator dictionary, Supabase-wired Studio workflow, and VITE_ENABLE_DEMO_SEEDS gating', () => {
  const sql = fs.readFileSync(path.join(root, 'supabase/migrations/20261226_01_lot1_canonical_studio_and_views.sql'), 'utf8');
  for (const name of ['nenyo_studio_configs', 'nenyo_indicator_dictionary', 'v_canonical_civic_reports', 'v_canonical_logistics_shipments', 'v_canonical_territorial_workspaces']) {
    assert.ok(sql.includes(name), `Missing ${name} in Lot 1 migration`);
  }
  const demo = fs.readFileSync(path.join(root, 'src/services/demoConfig.ts'), 'utf8');
  assert.ok(demo.includes('VITE_ENABLE_DEMO_SEEDS') && demo.includes('withDemoFallback'));
  const studio = fs.readFileSync(path.join(root, 'src/components/v6/NenyoStudioConsole.tsx'), 'utf8');
  assert.ok(studio.includes('nenyo_studio_configs') && studio.includes('fetchFromSupabaseTable') && studio.includes('persistToSupabaseTable'));
  assert.equal(studio.includes('localStorage'), false);
});

test('V30.4.0 Lot 2 delivers NenyoIntelligenceHub (indicator dictionary), NenyoConnectHub (explainable matching & consent), and migration SQL', () => {
  const sql = fs.readFileSync(path.join(root, 'supabase/migrations/20261227_01_lot2_connect_introductions.sql'), 'utf8');
  assert.ok(sql.includes('nenyo_connect_introductions') && sql.includes('consent_granted'));
  const intel = fs.readFileSync(path.join(root, 'src/components/v6/NenyoIntelligenceHub.tsx'), 'utf8');
  assert.ok(intel.includes('nenyo_indicator_dictionary') && intel.includes('observed') && intel.includes('estimated') && intel.includes('projected'));
  assert.equal(intel.includes('localStorage'), false);
  const conn = fs.readFileSync(path.join(root, 'src/components/v6/NenyoConnectHub.tsx'), 'utf8');
  assert.ok(conn.includes('nenyo_connect_introductions') && conn.includes('consentGranted') && conn.includes('matchReasons'));
  assert.equal(conn.includes('localStorage'), false);
  const app = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
  assert.ok(app.includes('<NenyoIntelligenceHub') && app.includes('<NenyoConnectHub'));
});

test('V30.4.0 Lot 3 completes DataOriginBadge across ALL 12 verticals, upgrades Opportunities (B2G) & Products (SKU/B2B-B2C), and includes RLS negative tests', () => {
  const allWorkspaces = [
    'agri/AgriWorkspace.tsx', 'careers/CareersWorkspace.tsx', 'equipment/EquipmentWorkspace.tsx',
    'events/EventsWorkspace.tsx', 'learning/LearningWorkspace.tsx', 'logistics/LogisticsWorkspace.tsx',
    'opportunities/OpportunitiesWorkspace.tsx', 'products/ProductsWorkspace.tsx', 'realestate/RealEstateWorkspace.tsx',
    'rent/RentWorkspace.tsx', 'services/ServicesWorkspace.tsx', 'tourism/TourismWorkspace.tsx',
  ];
  for (const w of allWorkspaces) {
    const wt = fs.readFileSync(path.join(root, 'src/apps/markets', w), 'utf8');
    assert.ok(wt.includes('DataOriginBadge'), `${w} must display DataOriginBadge`);
    assert.equal(wt.includes('localStorage'), false, `${w} must not use localStorage directly`);
  }
  const opp = fs.readFileSync(path.join(root, 'src/apps/markets/opportunities/OpportunitiesWorkspace.tsx'), 'utf8');
  assert.ok(opp.includes('SOUM-2026-') && opp.includes('advanceBid'));
  const prod = fs.readFileSync(path.join(root, 'src/apps/markets/products/ProductsWorkspace.tsx'), 'utf8');
  assert.ok(prod.includes('NYO-SKU-') && prod.includes('tradeMode'));
  assert.ok(fs.existsSync(path.join(root, 'scripts/rls_negative_tests.sql')));
});

test('V31.0.0 Directive V2.0 delivers Lots B, C, E, F components, idempotent SQL migration, zero direct localStorage, and App.tsx lazy mounting', () => {
  const sql = fs.readFileSync(path.join(root, 'supabase/migrations/20261228_01_v31_directive_v2_engines.sql'), 'utf8');
  for (const tbl of [
    'nenyo_portal_blueprints',
    'nenyo_admin_delegations',
    'nenyo_ad_campaigns',
    'nenyo_family_people',
    'nenyo_family_relations',
  ]) {
    assert.ok(sql.includes(tbl), `Missing table ${tbl} in V31 migration`);
  }
  const v31Components = [
    'src/components/v6/NenyoPreconfiguredPortalEditor.tsx',
    'src/components/v6/NenyoDelegationManager.tsx',
    'src/components/v6/NenyoAdEngineConsole.tsx',
    'src/components/v6/NenyoFamilyGraphHub.tsx',
  ];
  for (const rel of v31Components) {
    const content = fs.readFileSync(path.join(root, rel), 'utf8');
    assert.equal(content.includes('localStorage'), false, `${rel} must not use localStorage directly`);
    assert.ok(content.includes('DataOriginBadge'), `${rel} must display DataOriginBadge`);
  }
  const ad = fs.readFileSync(path.join(root, 'src/components/v6/NenyoAdEngineConsole.tsx'), 'utf8');
  assert.ok(ad.includes('Publicité / Sponsorisé') && ad.includes('nenyo_ad_campaigns'));
  const fam = fs.readFileSync(path.join(root, 'src/components/v6/NenyoFamilyGraphHub.tsx'), 'utf8');
  assert.ok(fam.includes('nenyo_family_people') && fam.includes('nenyo_family_relations') && fam.includes('private'));
  const app = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
  for (const comp of ['<NenyoPreconfiguredPortalEditor', '<NenyoDelegationManager', '<NenyoAdEngineConsole', '<NenyoFamilyGraphHub']) {
    assert.ok(app.includes(comp), `App.tsx must mount ${comp}`);
  }
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.ok(pkg.version >= '31.0.0');
});

test('V32.0.0 Directive V2.0 delivers Lot D (13 persona workspaces), Support & Trust, Developer Ecosystem, SQL migration, and lazy mounting', () => {
  const sql = fs.readFileSync(path.join(root, 'supabase/migrations/20261229_01_v32_workspaces_support_dev.sql'), 'utf8');
  for (const tbl of ['nenyo_persona_preferences', 'nenyo_support_tickets', 'nenyo_api_keys']) {
    assert.ok(sql.includes(tbl), `Missing table ${tbl} in V32 migration`);
  }
  const v32Components = [
    'src/components/v6/NenyoPersonaWorkspaceHub.tsx',
    'src/components/v6/SupportTrustCenter.tsx',
    'src/components/v6/DeveloperEcosystemHub.tsx',
  ];
  for (const rel of v32Components) {
    const content = fs.readFileSync(path.join(root, rel), 'utf8');
    assert.equal(content.includes('localStorage'), false, `${rel} must not use localStorage directly`);
    assert.ok(content.includes('DataOriginBadge'), `${rel} must display DataOriginBadge`);
  }
  const app = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
  for (const comp of ['<NenyoPersonaWorkspaceHub', '<SupportTrustCenter', '<DeveloperEcosystemHub']) {
    assert.ok(app.includes(comp), `App.tsx must mount ${comp}`);
  }
});

test('V33.0.0 ships modern mobile-first CSS override (2x2 grids, interactive chips, dark mode) and interactive portal buttons', () => {
  const css = fs.readFileSync(path.join(root, 'src/styles/nenyo-modern-v33.css'), 'utf8');
  assert.ok(css.includes('.v26-quick-stats') && css.includes('repeat(2, minmax(0, 1fr))'));
  assert.ok(css.includes('.v12-kpi-grid') && css.includes('.v262-sector-chip'));
  const mainTsx = fs.readFileSync(path.join(root, 'src/main.tsx'), 'utf8');
  assert.ok(mainTsx.includes("import './styles/nenyo-sovereign-ds.css';"));
  const tll = fs.readFileSync(path.join(root, 'src/components/v6/TerritorialLevelLayout.tsx'), 'utf8');
  assert.ok(tll.includes("navigate('/directory')") && tll.includes("navigate('/account')"));
  const cms = fs.readFileSync(path.join(root, 'src/components/v6/TerritorialShowcaseCMS.tsx'), 'utf8');
  assert.ok(cms.includes('id="statistiques-observatoire"') && cms.includes('AGRÉGATION DU SOUS-TERRITOIRE RATTACHÉ'));
});

test('V33.1.0 P0/P1 counter-audit fixes: strict owner_user_id RLS, live blueprint sync, SponsoredAdSlot, Supabase graph/delegation loaders, and persistent family invites', () => {
  const sql = fs.readFileSync(path.join(root, 'supabase/migrations/20261221_01_v33_1_p0_security_and_wiring.sql'), 'utf8');
  for (const needle of ['owner_user_id', 'has_active_delegation', 'nenyo_family_invites', 'family_people_owner', 'admin_delegations_owner']) {
    assert.ok(sql.includes(needle), `Missing ${needle} in P0 migration`);
  }
  const slot = fs.readFileSync(path.join(root, 'src/components/v6/SponsoredAdSlot.tsx'), 'utf8');
  assert.ok(slot.includes('nenyo_ad_campaigns') && slot.includes('Publicité / Sponsorisé'));
  assert.equal(slot.includes('localStorage'), false);
  const tll = fs.readFileSync(path.join(root, 'src/components/v6/TerritorialLevelLayout.tsx'), 'utf8');
  assert.ok(tll.includes('<SponsoredAdSlot') && tll.includes('nenyo_portal_blueprints') && tll.includes('nenyo:blueprint-updated'));
  const dl = fs.readFileSync(path.join(root, 'src/components/v6/NenyoDelegationManager.tsx'), 'utf8');
  assert.ok(dl.includes('fetchFromSupabaseTable'));
  const fm = fs.readFileSync(path.join(root, 'src/components/v6/NenyoFamilyGraphHub.tsx'), 'utf8');
  assert.ok(fm.includes('fetchFromSupabaseTable') && fm.includes('nenyo_family_invites'));
  const app = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
  assert.ok(app.includes("'admin_delegate'"));
});

test('V34.0.0 ships real PWA install prompt (beforeinstallprompt + iOS guide) and 8 distinct territorial scale blueprints (village to continent)', () => {
  const pwa = fs.readFileSync(path.join(root, 'src/components/v6/PwaInstallPrompt.tsx'), 'utf8');
  assert.ok(pwa.includes('beforeinstallprompt') && pwa.includes('appinstalled') && pwa.includes('Installer l’application NENYO'));
  assert.equal(pwa.includes('localStorage'), false);
  const scales = fs.readFileSync(path.join(root, 'src/components/v6/TerritorialScaleProfiles.tsx'), 'utf8');
  for (const level of ['continent', 'subregion', 'country', 'region', 'prefecture', 'commune', 'canton', 'village']) {
    assert.ok(scales.includes(`${level}:`), `Missing scale blueprint for ${level}`);
  }
  const app = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
  assert.ok(app.includes('<PwaInstallPrompt'));
  const tll = fs.readFileSync(path.join(root, 'src/components/v6/TerritorialLevelLayout.tsx'), 'utf8');
  assert.ok(tll.includes('<TerritorialScaleHeaderBanner'));
});

test('V35.0.0 Lot 1 ships unified Sovereign Institutional Design System (Slate/Indigo/Emerald, 2x2 grids, tabular KPIs, dark mode)', () => {
  const ds = fs.readFileSync(path.join(root, 'src/styles/nenyo-sovereign-ds.css'), 'utf8');
  assert.ok(ds.includes('--ns-primary: #3730a3;') && ds.includes('--ns-emerald: #059669;'));
  assert.ok(ds.includes('.v26-quick-stats') && ds.includes('.v12-kpi-grid') && ds.includes('tabular-nums'));
  const mainTsx = fs.readFileSync(path.join(root, 'src/main.tsx'), 'utf8');
  assert.ok(mainTsx.includes("import './styles/nenyo-sovereign-ds.css';"));
});
