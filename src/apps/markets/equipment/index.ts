export interface MarketAppConfig {
  id: 'equipment';
  brandName: string;
  subdomain: string;
  path: string;
  accent: string;
  workflowMode: 'rfq';
  businessModels: string[];
  tagline: string;
  categories: string[];
  storefrontEnabled: boolean;
  benchmarks: string[];
}

export const MARKET_APP_CONFIG: MarketAppConfig = {
  id: 'equipment',
  brandName: "NENYO Industry",
  subdomain: "industry.nenyo.africa",
  path: '/markets/equipment',
  accent: '#6D28D9',
  workflowMode: 'rfq',
  businessModels: ["B2B", "B2G", "G2B"],
  tagline: "Machines de transformation, solaire, unités clés en main & pièces",
  categories: ["Transformation agro", "Solaire & Énergie", "Atelier & BTP", "Pièces détachées"],
  storefrontEnabled: true,
  benchmarks: ["Alibaba.com", "Faire"],
};
