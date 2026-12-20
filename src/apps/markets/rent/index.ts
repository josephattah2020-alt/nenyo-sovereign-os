export interface MarketAppConfig {
  id: 'rent';
  brandName: string;
  subdomain: string;
  path: string;
  accent: string;
  workflowMode: 'rental';
  businessModels: string[];
  tagline: string;
  categories: string[];
  storefrontEnabled: boolean;
  benchmarks: string[];
}

export const MARKET_APP_CONFIG: MarketAppConfig = {
  id: 'rent',
  brandName: "NENYO Rent",
  subdomain: "rent.nenyo.africa",
  path: '/markets/rent',
  accent: '#D97706',
  workflowMode: 'rental',
  businessModels: ["C2C", "B2C", "B2B"],
  tagline: "Location d’engins BTP, véhicules 4×4, groupes & salles",
  categories: ["Engins BTP", "Véhicules 4×4", "Énergie mobile", "Salles & Événements"],
  storefrontEnabled: true,
  benchmarks: ["Aid Management Platform", "Alibaba.com"],
};
