export interface MarketAppConfig {
  id: 'products';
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
  id: 'products',
  brandName: "NENYO Trade",
  subdomain: "trade.nenyo.africa",
  path: '/markets/products',
  accent: '#FF6B35',
  workflowMode: 'rfq',
  businessModels: ["B2B", "B2C", "C2C", "B2G"],
  tagline: "Produits, gros, MOQ, export ZLECAf & négociation RFQ",
  categories: ["Agro-transformés", "Matériaux BTP", "Énergie", "Textile & Artisanat"],
  storefrontEnabled: true,
  benchmarks: ["Alibaba.com", "Faire"],
};
