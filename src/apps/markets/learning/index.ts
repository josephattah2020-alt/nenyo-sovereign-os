export interface MarketAppConfig {
  id: 'learning';
  brandName: string;
  subdomain: string;
  path: string;
  accent: string;
  workflowMode: 'enrollment';
  businessModels: string[];
  tagline: string;
  categories: string[];
  storefrontEnabled: boolean;
  benchmarks: string[];
}

export const MARKET_APP_CONFIG: MarketAppConfig = {
  id: 'learning',
  brandName: "NENYO Academy",
  subdomain: "academy.nenyo.africa",
  path: '/markets/learning',
  accent: '#4338CA',
  workflowMode: 'enrollment',
  businessModels: ["B2C", "B2B", "Institutions"],
  tagline: "Formations certifiantes agri-business, export ZLECAf & digital",
  categories: ["Export & ZLECAf", "Agri-business", "Gestion coopérative", "Outils numériques"],
  storefrontEnabled: true,
  benchmarks: ["Aid Management Platform", "Alibaba.com"],
};
