export interface MarketAppConfig {
  id: 'realestate';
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
  id: 'realestate',
  brandName: "NENYO Property",
  subdomain: "property.nenyo.africa",
  path: '/markets/realestate',
  accent: '#B45309',
  workflowMode: 'rfq',
  businessModels: ["B2C", "B2B", "C2C"],
  tagline: "Terrains agricoles, parcelles industrielles, bureaux & titres vérifiés",
  categories: ["Terrains agricoles", "Zones industrielles", "Bureaux & Entrepôts", "Logements"],
  storefrontEnabled: true,
  benchmarks: ["Alibaba.com", "Faire"],
};
