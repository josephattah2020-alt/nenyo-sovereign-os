export interface MarketAppConfig {
  id: 'careers';
  brandName: string;
  subdomain: string;
  path: string;
  accent: string;
  workflowMode: 'ats';
  businessModels: string[];
  tagline: string;
  categories: string[];
  storefrontEnabled: boolean;
  benchmarks: string[];
}

export const MARKET_APP_CONFIG: MarketAppConfig = {
  id: 'careers',
  brandName: "NENYO Talent",
  subdomain: "talent.nenyo.africa",
  path: '/markets/careers',
  accent: '#7C3AED',
  workflowMode: 'ats',
  businessModels: ["B2C", "B2B", "G2C"],
  tagline: "Recrutement, missions spécialisées, candidatures ATS & profils vérifiés",
  categories: ["Ingénierie & Tech", "Agro-économie", "Gestion & Finance", "BTP & Terrain"],
  storefrontEnabled: true,
  benchmarks: ["Upwork"],
};
