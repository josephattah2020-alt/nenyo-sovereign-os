import { MARKET_APP_CONFIG as productsConfig } from './products';
import { MARKET_APP_CONFIG as agriConfig } from './agri';
import { MARKET_APP_CONFIG as equipmentConfig } from './equipment';
import { MARKET_APP_CONFIG as servicesConfig } from './services';
import { MARKET_APP_CONFIG as logisticsConfig } from './logistics';
import { MARKET_APP_CONFIG as realestateConfig } from './realestate';
import { MARKET_APP_CONFIG as careersConfig } from './careers';
import { MARKET_APP_CONFIG as tourismConfig } from './tourism';
import { MARKET_APP_CONFIG as opportunitiesConfig } from './opportunities';
import { MARKET_APP_CONFIG as learningConfig } from './learning';
import { MARKET_APP_CONFIG as rentConfig } from './rent';
import { MARKET_APP_CONFIG as eventsConfig } from './events';

export const INDEPENDENT_MARKET_APPS = [productsConfig, agriConfig, equipmentConfig, servicesConfig, logisticsConfig, realestateConfig, careersConfig, tourismConfig, opportunitiesConfig, learningConfig, rentConfig, eventsConfig] as const;

export type IndependentMarketId = (typeof INDEPENDENT_MARKET_APPS)[number]['id'];

export function getMarketAppConfig(id: string) {
  return INDEPENDENT_MARKET_APPS.find((m) => m.id === id) || null;
}

/**
 * Détecte si l’application est ouverte via un sous-domaine dédié (ex: trade.nenyo.africa)
 * ou un chemin autonome (/markets/trade, /site/tg/danyi).
 */
export function resolveActiveHostApp(hostname: string, pathname: string): {
  mode: 'hub' | 'market' | 'territory';
  targetId: string | null;
} {
  const host = (hostname || '').toLowerCase();
  const path = (pathname || '').toLowerCase();

  for (const app of INDEPENDENT_MARKET_APPS) {
    const subPrefix = app.subdomain.split('.')[0] + '.';
    if (host.startsWith(subPrefix)) {
      return { mode: 'market', targetId: app.id };
    }
  }
  if (path.startsWith('/markets/')) {
    const seg = path.split('/')[2] || '';
    const found = getMarketAppConfig(seg);
    if (found) return { mode: 'market', targetId: found.id };
  }
  if (host.endsWith('.nenyo.africa') && !host.startsWith('www.') && !host.startsWith('app.')) {
    return { mode: 'territory', targetId: host.split('.')[0] };
  }
  if (path.startsWith('/site/')) {
    return { mode: 'territory', targetId: path.replace(/^\/site\//, '') };
  }
  return { mode: 'hub', targetId: null };
}
