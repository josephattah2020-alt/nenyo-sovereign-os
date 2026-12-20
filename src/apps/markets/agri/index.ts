export interface MarketAppConfig {
  id: 'agri';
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
  id: 'agri',
  brandName: "NENYO Agro",
  subdomain: "agro.nenyo.africa",
  path: '/markets/agri',
  accent: '#15803D',
  workflowMode: 'rfq',
  businessModels: ["P2P", "B2B", "Coopératives"],
  tagline: "Lots de récoltes, coopératives vérifiées, intrants & contrats d’achat",
  categories: ["Café & Cacao", "Manioc & Gari", "Céréales", "Intrants agricoles"],
  storefrontEnabled: true,
  benchmarks: ["Alibaba.com", "Faire"],
};
