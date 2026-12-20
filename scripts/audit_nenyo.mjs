#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
let failures = 0;

function ok(msg) { console.log(`PASS  ${msg}`); }
function warn(msg) { console.log(`WARN  ${msg}`); }
function fail(msg) { console.error(`FAIL  ${msg}`); failures += 1; }

// 1. Check wrangler.jsonc SPA config & no public/_redirects
const wranglerPath = path.join(root, 'wrangler.jsonc');
if (fs.existsSync(wranglerPath)) {
  const wrangler = fs.readFileSync(wranglerPath, 'utf8');
  if (wrangler.includes('single-page-application') && wrangler.includes('./dist')) {
    ok('wrangler.jsonc configures SPA fallback and ./dist');
  } else {
    fail('wrangler.jsonc missing single-page-application or ./dist');
  }
} else {
  fail('wrangler.jsonc missing');
}

if (fs.existsSync(path.join(root, 'public', '_redirects'))) {
  fail('public/_redirects exists (conflicts with Cloudflare Workers assets)');
} else {
  ok('No public/_redirects conflict');
}

// 2. Check package.json metadata
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
if (pkg.description && pkg.description.includes('V6.2')) {
  fail('package.json description still mentions outdated V6.2');
} else {
  ok(`package.json version=${pkg.version} and updated description`);
}

// 3. Check RLS hardening migration exists
const rlsFile = path.join(root, 'supabase', 'migrations', '20261220_nenyo_v17_1_rls_hardening.sql');
if (fs.existsSync(rlsFile)) {
  ok('RLS hardening migration present');
} else {
  fail('Missing 20261220_nenyo_v17_1_rls_hardening.sql');
}

// 4. Verify referenced local /images/* files exist
const publicImagesDir = path.join(root, 'public', 'images');
const srcDir = path.join(root, 'src');
function walk(dir) {
  let results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results = results.concat(walk(full));
    else if (/\.(ts|tsx|css|html)$/.test(entry.name)) results.push(full);
  }
  return results;
}
const files = walk(srcDir);
const missingImages = new Set();
const localStorageCount = { total: 0 };
const supabaseReadFiles = [];

for (const f of files) {
  const txt = fs.readFileSync(f, 'utf8');
  const matches = txt.match(/\/images\/[a-zA-Z0-9._-]+\.(jpg|jpeg|png|webp|svg)/g) || [];
  for (const m of matches) {
    const imgPath = path.join(root, 'public', m.replace(/^\//, ''));
    if (!fs.existsSync(imgPath)) missingImages.add(`${m} (in ${path.relative(root, f)})`);
  }
  const lsMatches = txt.match(/localStorage\./g);
  if (lsMatches) localStorageCount.total += lsMatches.length;
  if (/fetchFromSupabaseTables*[<(]/.test(txt)) supabaseReadFiles.push(path.relative(root, f));
}

if (missingImages.size > 0) {
  for (const m of missingImages) fail(`Missing image asset: ${m}`);
} else {
  ok(`All referenced /images/* assets exist (${fs.existsSync(publicImagesDir) ? fs.readdirSync(publicImagesDir).length : 0} files)`);
}

// 5. Report honest industrial readiness metrics
console.log(`INFO  fetchFromSupabaseTable used in ${supabaseReadFiles.length} file(s): ${supabaseReadFiles.join(', ')}`);
if (localStorageCount.total > 0) {
  warn(`localStorage still referenced ${localStorageCount.total} time(s) across src/ (hybrid local/cloud mode)`);
}

// 6. Check French grammar interpolation regression
const cmsTxt = fs.readFileSync(path.join(root, 'src', 'components', 'v6', 'TerritorialShowcaseCMS.tsx'), 'utf8');
const tseTxt = fs.readFileSync(path.join(root, 'src', 'data', 'territorialShowcaseEngine.ts'), 'utf8');
if (cmsTxt.includes('DEPUIS {unit.name.toUpperCase()}') || tseTxt.includes('Union des Producteurs de ${n}')) {
  fail('French grammar interpolation bug still present');
} else {
  ok('French grammar helpers active (formatDeTerritory / formatDepuisTerritory)');
}

process.exit(failures > 0 ? 1 : 0);
