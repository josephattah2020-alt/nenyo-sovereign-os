export interface MarketAppConfig {
  id: 'opportunities';
  brandName: string;
  subdomain: string;
  path: string;
  accent: string;
  workflowMode: 'tender';
  businessModels: string[];
  tagline: string;
  categories: string[];
  storefrontEnabled: boolean;
  benchmarks: string[];
}

export const MARKET_APP_CONFIG: MarketAppConfig = {
  id: 'opportunities',
  brandName: "NENYO Business",
  subdomain: "business.nenyo.africa",
  path: '/markets/opportunities',
  accent: '#0F172A',
  workflowMode: 'tender',
  businessModels: ["G2B", "B2G", "B2NGO", "G2G"],
  tagline: "Appels d’offres publics/privés, co-investissements & soumissions",
  categories: ["Marchés publics", "Appels ONG", "Joint-Ventures", "Concessions"],
  storefrontEnabled: true,
  benchmarks: ["Aid Management Platform", "Alibaba.com"],
};
