export interface MarketAppConfig {
  id: 'logistics';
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
  id: 'logistics',
  brandName: "NENYO Logistics",
  subdomain: "logistics.nenyo.africa",
  path: '/markets/logistics',
  accent: '#0F766E',
  workflowMode: 'rfq',
  businessModels: ["B2B", "C2C", "G2B"],
  tagline: "Fret corridor, stockage, transit portuaire Lomé & livraison",
  categories: ["Fret routier", "Transit Port Lomé", "Entreposage froid", "Dernier kilomètre"],
  storefrontEnabled: true,
  benchmarks: ["Alibaba.com", "Faire"],
};
