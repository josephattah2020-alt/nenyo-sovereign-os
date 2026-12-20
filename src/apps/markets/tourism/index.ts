export interface MarketAppConfig {
  id: 'tourism';
  brandName: string;
  subdomain: string;
  path: string;
  accent: string;
  workflowMode: 'booking';
  businessModels: string[];
  tagline: string;
  categories: string[];
  storefrontEnabled: boolean;
  benchmarks: string[];
}

export const MARKET_APP_CONFIG: MarketAppConfig = {
  id: 'tourism',
  brandName: "NENYO Tourism",
  subdomain: "tourism.nenyo.africa",
  path: '/markets/tourism',
  accent: '#0284C7',
  workflowMode: 'booking',
  businessModels: ["B2C", "B2B"],
  tagline: "Écotourisme, hébergements, guides locaux vérifiés & réservations",
  categories: ["Hébergements", "Guides certifiés", "Circuits nature", "Patrimoine"],
  storefrontEnabled: true,
  benchmarks: ["Airbnb"],
};
