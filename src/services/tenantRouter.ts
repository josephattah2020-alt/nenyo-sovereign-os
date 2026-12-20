import { INDEPENDENT_MARKET_APPS, getMarketAppConfig } from '../apps/markets/registry';

export const PRIMARY_DOMAINS = ['nenyo.africa', 'nenyo.com'] as const;
export type PrimaryDomain = (typeof PRIMARY_DOMAINS)[number];

export interface TenantResolution {
  kind: 'hub' | 'market' | 'territory';
  tenantKey: string | null;
  canonicalHost: string;
  fallbackPath: string;
  isSubdomainMode: boolean;
}

const RESERVED_SUBDOMAINS = new Set(['www', 'app', 'hub', 'api', 'auth', 'cdn', 'studio', 'admin']);

export function slugifySubdomainLabel(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 63);
}

/**
 * Construit l’URL canonique unique d’une marketplace ou d’un territoire
 * sous nenyo.africa (ou nenyo.com) : ex. trade.nenyo.africa, danyi.nenyo.africa, danyi-wetrope.nenyo.africa
 */
export function buildCanonicalSubdomainUrl(
  kind: 'market' | 'territory',
  slugOrId: string,
  domain: PrimaryDomain = 'nenyo.africa'
): string {
  if (kind === 'market') {
    const app = getMarketAppConfig(slugOrId);
    if (app) return `https://${app.subdomain.replace(/nenyo\.africa$/, domain)}`;
  }
  const leaf = slugOrId.split('/').filter(Boolean).pop() || slugOrId;
  const label = slugifySubdomainLabel(leaf);
  return `https://${label}.${domain}`;
}

/**
 * Résout l’application/territoire actif depuis un sous-domaine live (*.nenyo.africa / *.nenyo.com)
 * ou depuis le chemin de secours (*.workers.dev/markets/<id> ou /site/<slug>).
 */
export function resolveTenantFromLocation(
  hostname: string,
  pathname: string
): TenantResolution {
  const host = (hostname || '').toLowerCase().trim();
  const path = (pathname || '/').toLowerCase().trim();

  const matchedDomain = PRIMARY_DOMAINS.find((d) => host === d || host.endsWith(`.${d}`));
  if (matchedDomain && host !== matchedDomain) {
    const sub = host.slice(0, -(matchedDomain.length + 1));
    if (!RESERVED_SUBDOMAINS.has(sub)) {
      const mkt = INDEPENDENT_MARKET_APPS.find((m) => m.subdomain.split('.')[0] === sub);
      if (mkt) {
        return {
          kind: 'market',
          tenantKey: mkt.id,
          canonicalHost: `${sub}.${matchedDomain}`,
          fallbackPath: mkt.path,
          isSubdomainMode: true,
        };
      }
      return {
        kind: 'territory',
        tenantKey: sub,
        canonicalHost: `${sub}.${matchedDomain}`,
        fallbackPath: `/site/${sub}`,
        isSubdomainMode: true,
      };
    }
  }

  if (path.startsWith('/markets/')) {
    const seg = path.split('/')[2] || '';
    const mkt = getMarketAppConfig(seg);
    if (mkt) {
      return {
        kind: 'market',
        tenantKey: mkt.id,
        canonicalHost: mkt.subdomain,
        fallbackPath: mkt.path,
        isSubdomainMode: false,
      };
    }
  }

  if (path.startsWith('/site/')) {
    const rawSlug = path.replace(/^\/site\//, '').replace(/\/+$/, '');
    const leaf = slugifySubdomainLabel(rawSlug.split('/').pop() || rawSlug);
    return {
      kind: 'territory',
      tenantKey: rawSlug,
      canonicalHost: `${leaf}.nenyo.africa`,
      fallbackPath: `/site/${rawSlug}`,
      isSubdomainMode: false,
    };
  }

  return {
    kind: 'hub',
    tenantKey: null,
    canonicalHost: 'nenyo.africa',
    fallbackPath: '/',
    isSubdomainMode: false,
  };
}
