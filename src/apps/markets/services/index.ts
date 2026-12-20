export interface MarketAppConfig {
  id: 'services';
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
  id: 'services',
  brandName: "NENYO Services",
  subdomain: "services.nenyo.africa",
  path: '/markets/services',
  accent: '#2563EB',
  workflowMode: 'rfq',
  businessModels: ["B2C", "B2B", "B2G", "B2NGO"],
  tagline: "Ingénierie, études, BTP, maintenance industrielle & audit",
  categories: ["Génie civil & BTP", "Études & Audit", "Maintenance", "Digital & IT"],
  storefrontEnabled: true,
  benchmarks: ["Alibaba.com", "Faire"],
};
