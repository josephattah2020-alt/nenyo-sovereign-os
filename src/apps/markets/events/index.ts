export interface MarketAppConfig {
  id: 'events';
  brandName: string;
  subdomain: string;
  path: string;
  accent: string;
  workflowMode: 'ticket';
  businessModels: string[];
  tagline: string;
  categories: string[];
  storefrontEnabled: boolean;
  benchmarks: string[];
}

export const MARKET_APP_CONFIG: MarketAppConfig = {
  id: 'events',
  brandName: "NENYO Events",
  subdomain: "events.nenyo.africa",
  path: '/markets/events',
  accent: '#BE185D',
  workflowMode: 'ticket',
  businessModels: ["B2C", "B2B", "G2C", "B2NGO"],
  tagline: "Forums économiques territoriaux, foires agricoles & billetterie",
  categories: ["Forums Invest", "Foires agricoles", "Journées Diaspora", "Stands B2B"],
  storefrontEnabled: true,
  benchmarks: ["Aid Management Platform", "Alibaba.com"],
};
