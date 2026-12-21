import React, { useEffect, useMemo, useState } from 'react';
import { EquipmentWorkspace } from '../../apps/markets/equipment/EquipmentWorkspace';
import { PromoSpotlightStrip } from './PromoSpotlightStrip';
import { AgriWorkspace } from '../../apps/markets/agri/AgriWorkspace';
import { ServicesWorkspace } from '../../apps/markets/services/ServicesWorkspace';
import { ProductsWorkspace } from '../../apps/markets/products/ProductsWorkspace';
import { LogisticsWorkspace } from '../../apps/markets/logistics/LogisticsWorkspace';
import { RealEstateWorkspace } from '../../apps/markets/realestate/RealEstateWorkspace';
import { CareersWorkspace } from '../../apps/markets/careers/CareersWorkspace';
import { TourismWorkspace } from '../../apps/markets/tourism/TourismWorkspace';
import { OpportunitiesWorkspace } from '../../apps/markets/opportunities/OpportunitiesWorkspace';
import { LearningWorkspace } from '../../apps/markets/learning/LearningWorkspace';
import { RentWorkspace } from '../../apps/markets/rent/RentWorkspace';
import { EventsWorkspace } from '../../apps/markets/events/EventsWorkspace';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Compass,
  Factory,
  Filter,
  GitCompare,
  GraduationCap,
  Handshake,
  Home,
  KeyRound,
  Layers,
  MapPin,
  MessageSquare,
  Package,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sprout,
  Star,
  Store,
  Ticket,
  TrendingUp,
  Truck,
  Wrench,
  X,
} from 'lucide-react';
import { AppLang } from '../../services/i18n';
import { SupplierStorefrontModal } from '../../apps/markets/SupplierStorefrontModal';
import { B2BProductDetailModal } from '../../apps/markets/B2BProductDetailModal';
import { B2BSellerRfqDashboard } from '../../apps/markets/B2BSellerRfqDashboard';
import { fetchFromSupabaseTable, persistToSupabaseTable } from '../../services/supabaseClient';
import { readLocalCache, writeLocalCache } from '../../services/dataRepository';
import { getMarketAppConfig } from '../../apps/markets/registry';

function getMarketSubdomain(id: MarketplaceId): string {
  const cfg = getMarketAppConfig(id === 'real_estate' ? 'realestate' : id);
  return cfg ? cfg.subdomain : `${id}.nenyo.africa`;
}

export type MarketplaceId =
  | 'agri'
  | 'equipment'
  | 'products'
  | 'services'
  | 'real_estate'
  | 'rent'
  | 'careers'
  | 'tourism'
  | 'learning'
  | 'opportunities'
  | 'logistics'
  | 'events';

interface MarketDefinition {
  id: MarketplaceId;
  brandName: string;
  code: string;
  models: string[];
  nameFr: string;
  nameEn: string;
  taglineFr: string;
  taglineEn: string;
  actionFr: string;
  actionEn: string;
  accent: string;
  heroBg: string;
  icon: React.ComponentType<{ size?: number | string }>;
  categories: string[];
  specLabelFr: string;
  specPlaceholder: string;
}

export interface MarketItemRecord {
  id: string;
  marketId: MarketplaceId;
  category: string;
  title: string;
  supplier: string;
  supplierYears: number;
  responseRate: string;
  rating: number;
  reviewsCount: number;
  territory: string;
  territoryUnitId?: string;
  priceLabel: string;
  priceNumeric: number;
  tieredPrice?: string;
  moq: string;
  leadTime: string;
  spec: string;
  imageUrl: string;
  description: string;
  certifications: string[];
  verified: boolean;
  createdAt: string;
}

interface MarketOrderRecord {
  id: string;
  marketId: MarketplaceId;
  itemId: string;
  itemTitle: string;
  supplier: string;
  buyerName: string;
  buyerContact: string;
  quantity: string;
  targetPrice: string;
  incoterm: string;
  note: string;
  status: 'Envoyée au fournisseur' | 'En négociation' | 'Devis reçu';
  createdAt: string;
}

const MARKET_DEFINITIONS: MarketDefinition[] = [
  {
    id: 'products',
    brandName: 'NENYO Trade',
    code: 'TRADE · MULTI-MODÈLES',
    models: ['B2C', 'C2C', 'B2B', 'B2G'],
    nameFr: 'Produits & Commerce B2B',
    nameEn: 'B2B Trade & Wholesale',
    taglineFr: 'Sourcing gros & export, fabricants, grossistes, MOQ et négociation RFQ',
    taglineEn: 'Wholesale sourcing, manufacturers, MOQ tiers & RFQ negotiation',
    actionFr: 'Demander un devis (RFQ)',
    actionEn: 'Request Quote (RFQ)',
    accent: '#FF6B35',
    heroBg: 'linear-gradient(135deg, #0D0D2B 0%, #3A1C6E 55%, #FF6B35 140%)',
    icon: ShoppingBag,
    categories: ['Toutes', 'Café & Cacao Export', 'Agro-transformés', 'Matériaux BTP', 'Emballages & Conditionnement'],
    specLabelFr: 'MOQ & Conditionnement',
    specPlaceholder: 'Ex : MOQ 500 kg · Sacs jute 60 kg',
  },
  {
    id: 'agri',
    brandName: 'NENYO Agro',
    code: 'AGRO · FILIÈRES',
    models: ['P2P', 'B2B', 'Coopératives'],
    nameFr: 'Agriculture & Agro-industrie',
    nameEn: 'Agriculture & Agribusiness',
    taglineFr: 'Lots de récoltes, coopératives vérifiées, intrants, stockage et contrats d’achat',
    taglineEn: 'Verified harvest lots, cooperatives, inputs & off-take contracts',
    actionFr: 'Réserver ce lot / RFQ',
    actionEn: 'Reserve Lot / RFQ',
    accent: '#00966E',
    heroBg: 'linear-gradient(135deg, #072920 0%, #00664B 60%, #00966E 120%)',
    icon: Sprout,
    categories: ['Toutes', 'Café Robusta / Arabica', 'Cacao fermenté', 'Avocats & Fruits', 'Manioc & Vivriers', 'Intrants & Plants'],
    specLabelFr: 'Tonnage & Humidité',
    specPlaceholder: 'Ex : 12 tonnes · Humidité < 11 %',
  },
  {
    id: 'equipment',
    brandName: 'NENYO Industry',
    code: 'INDUSTRY · ÉQUIP.',
    models: ['B2B', 'B2G', 'G2B'],
    nameFr: 'Industrie & Équipements',
    nameEn: 'Industry & Heavy Equipment',
    taglineFr: 'Machines de transformation, énergie solaire, unités clés en main et pièces',
    taglineEn: 'Processing machinery, solar units, turnkey lines & spare parts',
    actionFr: 'Cotations techniques',
    actionEn: 'Technical Quote',
    accent: '#5B2D8E',
    heroBg: 'linear-gradient(135deg, #0D0D2B 0%, #2D1858 60%, #8E2DE2 130%)',
    icon: Factory,
    categories: ['Toutes', 'Transformation agro', 'Solaire & Énergie', 'Hydraulique & Forage', 'BTP & Génie civil'],
    specLabelFr: 'Puissance & Capacité',
    specPlaceholder: 'Ex : 500 kg/h · Triphasé 380V · Garantie 24 mois',
  },
  {
    id: 'services',
    brandName: 'NENYO Services',
    code: 'SERVICES · PRO',
    models: ['B2C', 'B2B', 'B2G', 'B2NGO'],
    nameFr: 'Services Professionnels & BTP',
    nameEn: 'Professional & Engineering Services',
    taglineFr: 'Ingénierie, études, BTP, maintenance industrielle, audit et prestataires certifiés',
    taglineEn: 'Engineering, construction, maintenance, consulting & certified providers',
    actionFr: 'Demander une prestation',
    actionEn: 'Request Service',
    accent: '#2563EB',
    heroBg: 'linear-gradient(135deg, #0D1B3E 0%, #1E3A8A 65%, #2563EB 130%)',
    icon: Wrench,
    categories: ['Toutes', 'BTP & Architecture', 'Études & Conseil', 'Énergie & Maintenance', 'Juridique & Comptabilité'],
    specLabelFr: 'Livrable & Délai',
    specPlaceholder: 'Ex : Étude + plans EXE · 15 jours ouvrés',
  },
  {
    id: 'logistics',
    brandName: 'NENYO Logistics',
    code: 'LOGISTICS · FRET',
    models: ['B2B', 'C2C', 'Export'],
    nameFr: 'Transport, Fret & Entrepôts',
    nameEn: 'Freight, Transit & Warehousing',
    taglineFr: 'Corridors Lomé–Plateaux–CEDEAO, camions frigorifiques, transit portuaire et stockage',
    taglineEn: 'Regional corridors, cold chain trucks, port customs & warehousing',
    actionFr: 'Cotation transport',
    actionEn: 'Freight Quote',
    accent: '#0891B2',
    heroBg: 'linear-gradient(135deg, #082F49 0%, #0E7490 65%, #06B6D4 130%)',
    icon: Truck,
    categories: ['Toutes', 'Fret routier lourd', 'Chaîne du froid', 'Transit Port de Lomé', 'Entreposage'],
    specLabelFr: 'Charge utile & Corridor',
    specPlaceholder: 'Ex : Camion 25T · Danyi ↔ Port de Lomé',
  },
  {
    id: 'real_estate',
    brandName: 'NENYO Property',
    code: 'PROPERTY · FONCIER',
    models: ['C2C', 'B2C', 'B2B'],
    nameFr: 'Immobilier & Foncier Sécurisé',
    nameEn: 'Real Estate & Verified Land',
    taglineFr: 'Parcelles agricoles, zones industrielles, bureaux, entrepôts et dossiers vérifiés',
    taglineEn: 'Agricultural land, industrial plots, offices & verified titles',
    actionFr: 'Demander le dossier foncier',
    actionEn: 'Request Land Dossier',
    accent: '#B45309',
    heroBg: 'linear-gradient(135deg, #271506 0%, #78350F 65%, #D97706 130%)',
    icon: Home,
    categories: ['Toutes', 'Terres agricoles', 'Zones industrielles', 'Bureaux & Commerces', 'Résidentiel'],
    specLabelFr: 'Superficie & Statut titre',
    specPlaceholder: 'Ex : 5 hectares · Plan visé & Bornage GPS',
  },
  {
    id: 'careers',
    brandName: 'NENYO Talent',
    code: 'TALENT · EMPLOI',
    models: ['C2B', 'B2B', 'G2C'],
    nameFr: 'Emploi, Experts & Missions',
    nameEn: 'Jobs, Experts & Missions',
    taglineFr: 'Recrutement qualifié, ingénieurs agronomes, chefs de chantier, missions diaspora',
    taglineEn: 'Qualified hiring, agronomists, site engineers & diaspora missions',
    actionFr: 'Postuler / Proposer profil',
    actionEn: 'Apply / Submit Profile',
    accent: '#7C3AED',
    heroBg: 'linear-gradient(135deg, #1E1038 0%, #5B21B6 65%, #8B5CF6 130%)',
    icon: Briefcase,
    categories: ['Toutes', 'Agronomie & Terrain', 'Ingénierie & BTP', 'Tech & Data', 'Finance & Gestion'],
    specLabelFr: 'Contrat & Expérience',
    specPlaceholder: 'Ex : CDI / Mission 12 mois · Bac+4',
  },
  {
    id: 'tourism',
    brandName: 'NENYO Tourism',
    code: 'TOURISM · SÉJOURS',
    models: ['B2C', 'C2C', 'Collectivités'],
    nameFr: 'Tourisme, Écolodges & Circuits',
    nameEn: 'Tourism, Ecolodges & Circuits',
    taglineFr: 'Plateau de Danyi, Cascades de Yikpa, Monastère de Dzogbégan, hébergements & guides',
    taglineEn: 'Danyi Plateau, Yikpa Waterfalls, ecolodges & certified local guides',
    actionFr: 'Vérifier disponibilités',
    actionEn: 'Check Availability',
    accent: '#059669',
    heroBg: 'linear-gradient(135deg, #052E16 0%, #047857 65%, #10B981 130%)',
    icon: Compass,
    categories: ['Toutes', 'Écolodges & Hôtels', 'Circuits guidés', 'Patrimoine & Culture', 'Gastronomie locale'],
    specLabelFr: 'Capacité & Inclus',
    specPlaceholder: 'Ex : 2 à 12 pers · Guide + Pension complète',
  },
  {
    id: 'opportunities',
    brandName: 'NENYO Business',
    code: 'BUSINESS · INVEST',
    models: ['G2B', 'B2G', 'B2NGO', 'G2G'],
    nameFr: 'Appels d’offres & Investissements',
    nameEn: 'Tenders & Investment Deals',
    taglineFr: 'Marchés publics/privés, co-investissements diaspora, partenariats industriels',
    taglineEn: 'Tenders, diaspora co-investments & industrial joint ventures',
    actionFr: 'Accéder à la Data Room',
    actionEn: 'Access Data Room',
    accent: '#0D0D2B',
    heroBg: 'linear-gradient(135deg, #0D0D2B 0%, #1F2937 65%, #5B2D8E 130%)',
    icon: Handshake,
    categories: ['Toutes', 'Agro-transformation', 'Infrastructures', 'Énergie verte', 'Appels d’offres'],
    specLabelFr: 'Ticket & TRI cible',
    specPlaceholder: 'Ex : 25 M FCFA · Joint-venture / Prêt',
  },
  {
    id: 'learning',
    brandName: 'NENYO Academy',
    code: 'ACADEMY · CERTIF.',
    models: ['B2C', 'B2B', 'Institutions'],
    nameFr: 'Formations & Certifications',
    nameEn: 'Training & Certifications',
    taglineFr: 'Programmes certifiants agri-business, export ZLECAf, gestion coopérative et digital',
    taglineEn: 'Certified agribusiness, AfCFTA export, cooperative management & digital',
    actionFr: 'S’inscrire à la cohorte',
    actionEn: 'Enroll in Cohort',
    accent: '#4F46E5',
    heroBg: 'linear-gradient(135deg, #1E1B4B 0%, #3730A3 65%, #6366F1 130%)',
    icon: GraduationCap,
    categories: ['Toutes', 'Export & ZLECAf', 'Agro-écologie', 'Gestion & Finance', 'Outils Numériques'],
    specLabelFr: 'Format & Certificat',
    specPlaceholder: 'Ex : Hybride 4 semaines · Attestation vérifiée',
  },
  {
    id: 'rent',
    brandName: 'NENYO Rent',
    code: 'RENT · LOCATION',
    models: ['C2C', 'B2C', 'B2B'],
    nameFr: 'Location Engins, Salles & Matériel',
    nameEn: 'Equipment & Venue Rentals',
    taglineFr: 'Engins BTP, véhicules 4×4 plateau, groupes électrogènes et espaces événementiels',
    taglineEn: 'BTP machinery, 4x4 fleet, generators & conference halls',
    actionFr: 'Réserver les dates',
    actionEn: 'Book Dates',
    accent: '#D97706',
    heroBg: 'linear-gradient(135deg, #291802 0%, #92400E 65%, #F59E0B 130%)',
    icon: KeyRound,
    categories: ['Toutes', 'Véhicules 4×4', 'Engins BTP', 'Énergie & Sono', 'Salles de conférence'],
    specLabelFr: 'Tarif & Caution',
    specPlaceholder: 'Ex : Journalier / Hebdo · Chauffeur inclus',
  },
  {
    id: 'events',
    brandName: 'NENYO Events',
    code: 'EVENTS · FORUMS',
    models: ['B2C', 'B2B', 'G2C', 'B2NGO'],
    nameFr: 'Foires, Forums & Billetterie',
    nameEn: 'Trade Fairs, Forums & Ticketing',
    taglineFr: 'Forums économiques territoriaux, foires agricoles, journées diaspora et stands B2B',
    taglineEn: 'Economic forums, agri fairs, diaspora days & B2B booths',
    actionFr: 'Réserver un pass / stand',
    actionEn: 'Book Pass / Booth',
    accent: '#DB2777',
    heroBg: 'linear-gradient(135deg, #3B0726 0%, #9D174D 65%, #EC4899 130%)',
    icon: Ticket,
    categories: ['Toutes', 'Forums Investisseurs', 'Foires Agricoles', 'Rencontres Diaspora', 'Ateliers Pro'],
    specLabelFr: 'Date & Capacité',
    specPlaceholder: 'Ex : 18–20 Mars · Stand exposant 9 m²',
  },
];

const INITIAL_MARKET_ITEMS: MarketItemRecord[] = [
  // NENYO Trade (products)
  {
    id: 'trd-1',
    marketId: 'products',
    category: 'Café & Cacao Export',
    title: 'Café Robusta Premium du Plateau de Danyi — Torréfié ou Vert Export (Grade 1)',
    supplier: 'Union des Coopératives Caféières de Danyi (UCCD)',
    supplierYears: 8,
    responseRate: '98 % · < 2h',
    rating: 4.9,
    reviewsCount: 42,
    territory: 'Danyi-Apéyémé (Plateaux, Togo)',
    territoryUnitId: 'tg-danyi',
    priceLabel: '2 450 FCFA / kg',
    priceNumeric: 2450,
    tieredPrice: '≥ 1 tonne : 2 200 FCFA/kg · ≥ 5 tonnes : 1 980 FCFA/kg',
    moq: 'MOQ : 250 kg',
    leadTime: 'Expédition 5–7 jours (Port de Lomé)',
    spec: 'Humidité 10,8 % · Altitude 820 m · Sacs jute 60 kg',
    imageUrl: '/images/danyi-marche.jpg',
    description: 'Lots homogènes récoltés à la main sur le plateau de Danyi, séchés sur claies surélevées avec traçabilité par village et certificat phytosanitaire prêt pour l’export CEDEAO / UE.',
    certifications: ['Origine Danyi vérifiée', 'Certificat phytosanitaire', 'Contrôle qualité NENYO'],
    verified: true,
    createdAt: '2026-12-10',
  },
  {
    id: 'trd-2',
    marketId: 'products',
    category: 'Matériaux BTP',
    title: 'Ciment CPJ 42.5 & Fer à Béton Haute Adhérence — Livraison Chantier Plateaux',
    supplier: 'Horizon Matériaux & Négoce Togo SA',
    supplierYears: 6,
    responseRate: '96 % · < 3h',
    rating: 4.8,
    reviewsCount: 67,
    territory: 'DAGL / Grand Lomé → Plateaux',
    territoryUnitId: 'tg-dagl',
    priceLabel: '76 500 FCFA / tonne',
    priceNumeric: 76500,
    tieredPrice: '≥ 20 tonnes : 74 000 FCFA/t · ≥ 50 tonnes : 72 500 FCFA/t',
    moq: 'MOQ : 5 tonnes',
    leadTime: 'Livraison 48h sur Danyi & Plateaux',
    spec: 'Norme UEMOA · Facture proforma TVA incluse',
    imageUrl: '/images/chantier-danyi-wetrope.jpg',
    description: 'Approvisionnement direct usine avec bordereau de livraison géolocalisé pour collectivités, ONG, écoles et chantiers BTP de la Région des Plateaux.',
    certifications: ['Fournisseur Or NENYO', 'Facturation certifiée OTR'],
    verified: true,
    createdAt: '2026-12-12',
  },
  {
    id: 'trd-3',
    marketId: 'products',
    category: 'Agro-transformés',
    title: 'Gari Fin Supérieur & Farine de Manioc Panifiable (Sacs 25 kg / 50 kg)',
    supplier: 'Coopérative Féminine Nyékonakpoè — Canton d’Atigba',
    supplierYears: 5,
    responseRate: '95 % · < 4h',
    rating: 4.9,
    reviewsCount: 29,
    territory: 'Canton d’Atigba (Danyi 1)',
    territoryUnitId: 'tg-danyi-1-atigba',
    priceLabel: '18 500 FCFA / sac 25 kg',
    priceNumeric: 18500,
    tieredPrice: '≥ 20 sacs : 17 000 FCFA · ≥ 100 sacs : 15 800 FCFA',
    moq: 'MOQ : 10 sacs',
    leadTime: 'Prêt sous 72h',
    spec: 'Séchage solaire hygiénique · Sans additif · DLUO 12 mois',
    imageUrl: '/images/danyi-village.jpg',
    description: 'Production mécanisée et ensachée sous contrôle sanitaire, destinée aux supermarchés de Lomé, cantines scolaires et distributeurs diaspora.',
    certifications: ['Coopérative vérifiée', 'Hygiène alimentaire'],
    verified: true,
    createdAt: '2026-12-14',
  },

  // NENYO Agro (agri)
  {
    id: 'agr-1',
    marketId: 'agri',
    category: 'Cacao fermenté',
    title: 'Cacao Marchand Bien Fermenté — Campagne Principale Plateaux (Lot 18 Tonnes)',
    supplier: 'Fédération des Planteurs de Danyi & Kloto',
    supplierYears: 11,
    responseRate: '99 % · < 1h',
    rating: 4.9,
    reviewsCount: 54,
    territory: 'Commune de Danyi 1',
    territoryUnitId: 'tg-danyi-1',
    priceLabel: '2 150 FCFA / kg',
    priceNumeric: 2150,
    tieredPrice: 'Lot complet 18T : 2 050 FCFA/kg FOB Lomé',
    moq: 'MOQ : 2 tonnes',
    leadTime: 'Disponible immédiatement au magasin central',
    spec: 'Grainage 98 fèves/100g · Humidité 7,5 % · Zéro moisissure',
    imageUrl: '/images/region-plateaux.jpg',
    description: 'Fèves fermentées 6 jours en caisses bois, traçabilité parcellaire GPS compatible exigences export européennes (EUDR).',
    certifications: ['Traçabilité GPS EUDR', 'Coopérative agréée'],
    verified: true,
    createdAt: '2026-12-15',
  },
  {
    id: 'agr-2',
    marketId: 'agri',
    category: 'Avocats & Fruits',
    title: 'Avocats d’Altitude de Danyi (Calibre Export) — Contrats Hebdomadaires',
    supplier: 'Groupement Agro-Écologique de Dzogbégan',
    supplierYears: 4,
    responseRate: '94 % · < 3h',
    rating: 4.8,
    reviewsCount: 19,
    territory: 'Dzogbégan (Canton d’Atigba)',
    territoryUnitId: 'tg-danyi-1-atigba',
    priceLabel: '950 FCFA / kg',
    priceNumeric: 950,
    tieredPrice: '≥ 500 kg : 850 FCFA/kg · Caisse plastique ventilée 15 kg',
    moq: 'MOQ : 150 kg',
    leadTime: 'Récolte sur commande (48h)',
    spec: 'Culture raisonnée d’altitude · Calibre 280–350 g',
    imageUrl: '/images/danyi-hero-plateau.jpg',
    description: 'Approvisionnement direct bord-champ pour hôtels de Lomé, supermarchés et exportateurs sous-régionaux.',
    certifications: ['Producteur vérifié Danyi'],
    verified: true,
    createdAt: '2026-12-16',
  },

  // NENYO Industry (equipment)
  {
    id: 'ind-1',
    marketId: 'equipment',
    category: 'Transformation agro',
    title: 'Unité Complète de Transformation Manioc/Gari (Râpeuse + Presse Hydraulique + Séchoir Solaire)',
    supplier: 'EquipementAfrique Industrie — Division Machines',
    supplierYears: 7,
    responseRate: '99 % · < 2h',
    rating: 4.9,
    reviewsCount: 38,
    territory: 'DAGL / Grand Lomé (Installation tout Togo)',
    territoryUnitId: 'tg-dagl',
    priceLabel: '4 850 000 FCFA / ligne',
    priceNumeric: 4850000,
    tieredPrice: '≥ 2 unités : 4 500 000 FCFA · Installation + formation opérateurs incluses',
    moq: 'MOQ : 1 unité complète',
    leadTime: 'Livraison & mise en service 10 jours',
    spec: 'Inox alimentaire 304 · Capacité 800 kg/jour · Garantie 24 mois',
    imageUrl: '/images/chantier-danyi-wetrope.jpg',
    description: 'Ligne industrielle clé en main conçue pour les coopératives villageoises et PME agroalimentaires d’Afrique de l’Ouest, avec pièces de rechange disponibles à Lomé.',
    certifications: ['Inox 304 Certifié', 'SAV National 24/7', 'Fournisseur Vérifié'],
    verified: true,
    createdAt: '2026-12-11',
  },
  {
    id: 'ind-2',
    marketId: 'equipment',
    category: 'Solaire & Énergie',
    title: 'Kit Pompage Solaire & Mini-Adduction d’Eau Potable (Forage + Château 10 m³)',
    supplier: 'SolairePlateaux Ingénierie SARL',
    supplierYears: 6,
    responseRate: '97 % · < 2h',
    rating: 4.8,
    reviewsCount: 24,
    territory: 'Région des Plateaux',
    territoryUnitId: 'tg-plateaux',
    priceLabel: '6 900 000 FCFA / kit posé',
    priceNumeric: 6900000,
    tieredPrice: 'Tarif collectivités & communes sur devis proforma',
    moq: 'MOQ : 1 installation',
    leadTime: 'Étude hydro + pose en 21 jours',
    spec: 'Pompe immergée Grundfos / Lorentz · Panneaux 4,5 kWc · Monitoring GSM',
    imageUrl: '/images/danyi-hero-plateau.jpg',
    description: 'Solution autonome zéro carburant pour villages, écoles, fermes agricoles et centres de santé ruraux.',
    certifications: ['Garantie panneaux 25 ans', 'Installateur agréé'],
    verified: true,
    createdAt: '2026-12-13',
  },

  // NENYO Services
  {
    id: 'srv-1',
    marketId: 'services',
    category: 'BTP & Architecture',
    title: 'Maîtrise d’Œuvre & Réhabilitation Bâtiments Scolaires / Centres de Santé',
    supplier: 'Bureau d’Études Plateaux Ingénierie (BEPI)',
    supplierYears: 9,
    responseRate: '96 % · < 4h',
    rating: 4.9,
    reviewsCount: 31,
    territory: 'Préfecture de Danyi & Plateaux',
    territoryUnitId: 'tg-danyi',
    priceLabel: 'Sur devis · Dès 650 000 FCFA',
    priceNumeric: 650000,
    tieredPrice: 'Forfait étude + plans EXE + suivi de chantier géolocalisé',
    moq: '1 projet',
    leadTime: 'Démarrage sous 5 jours',
    spec: 'DQE détaillé + Rapports photo hebdomadaires NENYO',
    imageUrl: '/images/epp-danyi-wetrope.jpg',
    description: 'Accompagnement complet des communes, diaspora et investisseurs avec transparence totale sur les quantités de matériaux et jalons de chantier.',
    certifications: ['Ingénieur agréé', 'Assurance décennale'],
    verified: true,
    createdAt: '2026-12-09',
  },

  // NENYO Logistics
  {
    id: 'log-1',
    marketId: 'logistics',
    category: 'Fret routier lourd',
    title: 'Transport Frigorifique & Bâché 15T–30T — Corridor Danyi ↔ Atakpamé ↔ Port de Lomé',
    supplier: 'TransPlateaux Logistics & Transit',
    supplierYears: 10,
    responseRate: '98 % · < 1h',
    rating: 4.8,
    reviewsCount: 47,
    territory: 'Corridor Plateaux — Lomé',
    territoryUnitId: 'tg-plateaux',
    priceLabel: '185 000 FCFA / rotation 15T',
    priceNumeric: 185000,
    tieredPrice: 'Contrat mensuel coopératives : -15 %',
    moq: '1 chargement (groupage possible dès 2T)',
    leadTime: 'Départs quotidiens 05h00',
    spec: 'Suivi GPS temps réel · Assurance marchandise incluse',
    imageUrl: '/images/region-maritime.jpg',
    description: 'Enlèvement direct dans les magasins coopératifs de Danyi jusqu’au Port Autonome de Lomé avec formalités de transit.',
    certifications: ['Licence transport CEDEAO', 'Suivi GPS'],
    verified: true,
    createdAt: '2026-12-14',
  },

  // NENYO Property
  {
    id: 'prp-1',
    marketId: 'real_estate',
    category: 'Terres agricoles',
    title: 'Domaine Agro-Forestier 12 Hectares — Sol Fertile Altitude + Accès Piste & Source',
    supplier: 'Cabinet Foncier Sécurisé des Plateaux',
    supplierYears: 7,
    responseRate: '95 % · < 3h',
    rating: 4.8,
    reviewsCount: 16,
    territory: 'Commune de Danyi 2',
    territoryUnitId: 'tg-danyi-2',
    priceLabel: '1 800 000 FCFA / hectare',
    priceNumeric: 1800000,
    tieredPrice: 'Bail emphytéotique agricole ou cession sécurisée devant notaire',
    moq: 'Lot minimum : 3 hectares',
    leadTime: 'Visite terrain organisée sous 48h',
    spec: 'Levé topographique géoréférencé · Vérification coutumière & administrative',
    imageUrl: '/images/danyi-hero-plateau.jpg',
    description: 'Parcelles idéales pour caféiculture, vergers d’avocatiers ou ferme écotouristique avec dossier juridique vérifié.',
    certifications: ['Dossier vérifié notaire', 'Plan GPS'],
    verified: true,
    createdAt: '2026-12-12',
  },

  // NENYO Talent
  {
    id: 'tal-1',
    marketId: 'careers',
    category: 'Agronomie & Terrain',
    title: 'Ingénieur Agronome Coordinateur Filières Café/Cacao & Traçabilité (H/F)',
    supplier: 'Cluster Agro-Industriel Danyi-Plateaux',
    supplierYears: 5,
    responseRate: '97 % · < 24h',
    rating: 4.9,
    reviewsCount: 12,
    territory: 'Danyi-Apéyémé (Logement fourni)',
    territoryUnitId: 'tg-danyi-1-ville-apeyeme',
    priceLabel: '350 000 – 480 000 FCFA / mois',
    priceNumeric: 350000,
    tieredPrice: 'CDI + Moto de service + Prime qualité export',
    moq: 'Bac+4/5 Agronomie · 3 ans exp.',
    leadTime: 'Prise de poste : Janvier 2027',
    spec: 'Encadrement de 12 coopératives · Maîtrise SIG/GPS',
    imageUrl: '/images/region-plateaux.jpg',
    description: 'Pilotage de la certification qualité, formation des producteurs et suivi numérique des récoltes sur les 6 cantons de Danyi.',
    certifications: ['Employeur vérifié NENYO'],
    verified: true,
    createdAt: '2026-12-16',
  },

  // NENYO Tourism
  {
    id: 'tou-1',
    marketId: 'tourism',
    category: 'Circuits guidés',
    title: 'Circuit Immersion 3 Jours : Cascades de Yikpa, Monastère de Dzogbégan & Caféiers',
    supplier: 'Danyi Écotourisme & Guides Certifiés',
    supplierYears: 6,
    responseRate: '99 % · < 1h',
    rating: 4.9,
    reviewsCount: 63,
    territory: 'Préfecture de Danyi',
    territoryUnitId: 'tg-danyi',
    priceLabel: '65 000 FCFA / personne',
    priceNumeric: 65000,
    tieredPrice: 'Groupe ≥ 6 pers : 52 000 FCFA/pers · Hébergement + Repas inclus',
    moq: 'Dès 2 voyageurs',
    leadTime: 'Départs chaque vendredi & sur mesure',
    spec: 'Écolodge panorama + Guide bilingue FR/EN + Dégustation café du plateau',
    imageUrl: '/images/danyi-hero-plateau.jpg',
    description: 'Découverte authentique du plateau le plus frais du Togo, rencontres avec les producteurs et nuitée en écolodge panoramique.',
    certifications: ['Guide agréé', 'Écotourisme responsable'],
    verified: true,
    createdAt: '2026-12-15',
  },

  // NENYO Business (opportunities)
  {
    id: 'opp-1',
    marketId: 'opportunities',
    category: 'Agro-transformation',
    title: 'Co-Investissement : Unité de Torréfaction & Conditionnement Café de Danyi (Export UE)',
    supplier: 'NENYO Investment Room · Danyi',
    supplierYears: 4,
    responseRate: '99 % · < 2h',
    rating: 4.9,
    reviewsCount: 14,
    territory: 'Commune de Danyi 1',
    territoryUnitId: 'tg-danyi-1',
    priceLabel: 'Ticket dès 5 000 000 FCFA',
    priceNumeric: 5000000,
    tieredPrice: 'Besoin total : 45 M FCFA · Étude de faisabilité & compte d’exploitation prêts',
    moq: 'Investisseur / Diaspora / Fonds',
    leadTime: 'Clôture tour 1 : T1 2027',
    spec: 'Capacité 25 tonnes/an · Contrats d’écoulement identifiés',
    imageUrl: '/images/danyi-marche.jpg',
    description: 'Dossier bancable complet disponible en Data Room avec analyse de marché, devis machines et schéma de gouvernance audité.',
    certifications: ['Dossier audité NENYO', 'Data Room prête'],
    verified: true,
    createdAt: '2026-12-17',
  },

  // NENYO Academy
  {
    id: 'aca-1',
    marketId: 'learning',
    category: 'Export & ZLECAf',
    title: 'Certification Pratique : Structurer sa Coopérative & Exporter sous ZLECAf',
    supplier: 'NENYO Academy & Chambre de Commerce',
    supplierYears: 5,
    responseRate: '98 % · < 2h',
    rating: 4.9,
    reviewsCount: 84,
    territory: 'En ligne + Présentiel Lomé / Danyi',
    territoryUnitId: 'tg',
    priceLabel: '45 000 FCFA / participant',
    priceNumeric: 45000,
    tieredPrice: 'Tarif groupe coopérative (5 pers) : 180 000 FCFA',
    moq: '1 inscription',
    leadTime: 'Prochaine cohorte : 15 Janvier',
    spec: '4 semaines · 16h live + Modèles contrats export & certificats d’origine',
    imageUrl: '/images/epp-danyi-wetrope.jpg',
    description: 'Maîtrisez les règles d’origine ZLECAf, la facturation proforma internationale, les incoterms et les paiements sécurisés.',
    certifications: ['Attestation vérifiée QR'],
    verified: true,
    createdAt: '2026-12-10',
  },

  // NENYO Rent
  {
    id: 'rnt-1',
    marketId: 'rent',
    category: 'Véhicules 4×4',
    title: 'Pick-Up 4×4 Double Cabine avec Chauffeur — Missions Terrain Plateaux & Kara',
    supplier: 'Horizon Fleet & Mobilité Pro',
    supplierYears: 6,
    responseRate: '97 % · < 1h',
    rating: 4.8,
    reviewsCount: 33,
    territory: 'Lomé / Plateaux / Tout Togo',
    territoryUnitId: 'tg-dagl',
    priceLabel: '55 000 FCFA / jour',
    priceNumeric: 55000,
    tieredPrice: 'Semaine (7j) : 340 000 FCFA · Mois : sur devis',
    moq: 'Minimum 1 jour',
    leadTime: 'Mise à disposition 2h',
    spec: 'Climatisation · Assurance tous risques · Chauffeur connaissant Danyi',
    imageUrl: '/images/region-kara.jpg',
    description: 'Flotte entretenue pour délégations d’investisseurs, ingénieurs, audits terrain et missions institutionnelles.',
    certifications: ['Assurance Pro', 'Assistance 24/7'],
    verified: true,
    createdAt: '2026-12-13',
  },

  // NENYO Events
  {
    id: 'evt-1',
    marketId: 'events',
    category: 'Forums Investisseurs',
    title: 'Forum Économique & Diaspora de la Préfecture de Danyi — Édition 2027',
    supplier: 'Comité d’Organisation NENYO × Territoires',
    supplierYears: 3,
    responseRate: '99 % · < 1h',
    rating: 4.9,
    reviewsCount: 28,
    territory: 'Danyi-Apéyémé & Streaming International',
    territoryUnitId: 'tg-danyi',
    priceLabel: 'Pass Pro 25 000 FCFA · Stand 150 000 FCFA',
    priceNumeric: 25000,
    tieredPrice: 'Accès citoyen gratuit sur inscription · Stand B2B 9 m² équipé',
    moq: '1 pass ou 1 stand',
    leadTime: '18–20 Mars 2027',
    spec: 'Rencontres B2B, pitchs projets bancables, exposition café/cacao',
    imageUrl: '/images/danyi-hero-plateau.jpg',
    description: 'Le rendez-vous annuel connectant les 55 villages de Danyi, les investisseurs régionaux, la diaspora et les acheteurs internationaux.',
    certifications: ['Événement officiel NENYO'],
    verified: true,
    createdAt: '2026-12-18',
  },
];

const ITEMS_KEY = 'nenyo_v14_market_items';
const ORDERS_KEY = 'nenyo_v14_market_orders';

interface TwelveMarketplacesHubProps {
  lang: AppLang;
  activeTerritoryName: string;
  initialMarketId?: MarketplaceId | null;
  onMarketUrlChange?: (id: MarketplaceId | null) => void;
  onOpenTerritory?: (unitId: string) => void;
}

export const TwelveMarketplacesHub: React.FC<TwelveMarketplacesHubProps> = ({
  lang,
  activeTerritoryName,
  initialMarketId = null,
  onMarketUrlChange,
  onOpenTerritory,
}) => {
  const isEn = lang === 'en';

  const [activeMarketId, setActiveMarketId] = useState<MarketplaceId | null>(initialMarketId);
  const [hubSearch, setHubSearch] = useState('');
  const [aliMode, setAliMode] = useState<'produits' | 'fabricants' | 'b2b' | 'mondial'>('produits');
  const [aliFilter, setAliFilter] = useState<'all' | 'agro' | 'equip' | 'b2b' | 'verifie'>('all');
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<{ id: string; title: string; priceLabel: string; supplier: string; qty: number }[]>(
    () => readLocalCache<{ id: string; title: string; priceLabel: string; supplier: string; qty: number }[]>('nenyo_v28_cart') || []
  );
  const addToCart = (it: { id: string; title: string; priceLabel: string; supplier: string }) => {
    setCartItems((prev) => {
      const existing = prev.find((c) => c.id === it.id);
      const next = existing
        ? prev.map((c) => (c.id === it.id ? { ...c, qty: c.qty + 1 } : c))
        : [...prev, { ...it, qty: 1 }];
      writeLocalCache('nenyo_v28_cart', next);
      return next;
    });
  };
  const updateCartQty = (id: string, delta: number) => {
    setCartItems((prev) => {
      const next = prev
        .map((c) => (c.id === id ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0);
      writeLocalCache('nenyo_v28_cart', next);
      return next;
    });
  };
  const cartTotalCount = cartItems.reduce((acc, c) => acc + c.qty, 0);
  const pickSmartProductImage = (title: string, category: string, fallback?: string) => {
    const t = `${title} ${category}`.toLowerCase();
    if (/café|cafe|cacao|gari|manioc|miel|agro|riz|maïs|mais|soja|haricot|karité/.test(t)) return '/images/promo-agri.jpg';
    if (/solaire|machine|équip|equip|pompe|moteur|moulin|tracteur|générateur|panneau/.test(t)) return '/images/promo-equipment.jpg';
    if (/hôtel|hotel|circuit|touris|guide|héberg/.test(t)) return '/images/promo-tourism.jpg';
    if (/chantier|ciment|bâtiment|batiment|immobilier|terrain|construction/.test(t)) return '/images/chantier-danyi-wetrope.jpg';
    if (fallback && !fallback.includes('danyi-village') && !fallback.includes('wome')) return fallback;
    return '/images/danyi-marche.jpg';
  };
  const [chatOpen, setChatOpen] = useState(false);
  const [chatSupplier, setChatSupplier] = useState<string>('');
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<Record<string, { id: string; from: 'acheteur' | 'fournisseur'; text: string; at: string }[]>>(
    () => readLocalCache<Record<string, { id: string; from: 'acheteur' | 'fournisseur'; text: string; at: string }[]>>('nenyo_v281_supplier_chat') || {}
  );
  const sendSupplierMsg = (e: React.FormEvent) => {
    e.preventDefault();
    const txt = chatInput.trim();
    if (!txt || !chatSupplier) return;
    const now = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    const nextThread = [
      ...(chatMessages[chatSupplier] || []),
      { id: `msg-${Date.now()}`, from: 'acheteur' as const, text: txt, at: now },
      { id: `rep-${Date.now() + 1}`, from: 'fournisseur' as const, text: 'Message enregistré. Un responsable vérifié vous répondra avec le tarif MOQ et le délai d’expédition.', at: now },
    ];
    const nextAll = { ...chatMessages, [chatSupplier]: nextThread };
    setChatMessages(nextAll);
    writeLocalCache('nenyo_v281_supplier_chat', nextAll);
    setChatInput('');
  };
  const computeTrustScore = (verified: boolean, supplier: string) => {
    // 5-factor Trust Score (0-100) aligned with Proposal-scope-Danyi p.21-22
    const identity = verified ? 25 : 10;
    const financial = verified ? 18 : 10;
    const activity = 14 + (supplier.length % 6);
    const transparency = verified ? 19 : 11;
    const feedback = 12 + (supplier.length % 7);
    return Math.min(99, identity + financial + activity + transparency + feedback);
  };
  const [storefrontSupplier, setStorefrontSupplier] = useState<string | null>(null);

  React.useEffect(() => {
    const handler = (ev: Event) => {
      const ce = ev as CustomEvent<{ marketId?: string }>;
      const id = ce.detail?.marketId;
      if (id && MARKET_DEFINITIONS.some((m) => m.id === id)) {
        selectMarket(id as MarketplaceId);
      }
    };
    window.addEventListener('nenyo:open-market', handler);
    return () => window.removeEventListener('nenyo:open-market', handler);
  });
  const [items, setItems] = useState<MarketItemRecord[]>(() => {
    try {
      const parsed = readLocalCache<MarketItemRecord[]>(ITEMS_KEY);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch {
      // ignore
    }
    return INITIAL_MARKET_ITEMS;
  });

  const [orders, setOrders] = useState<MarketOrderRecord[]>(() => {
    try {
      const parsed = readLocalCache<MarketOrderRecord[]>(ORDERS_KEY);
      if (parsed) return parsed;
    } catch {
      // ignore
    }
    return [];
  });

  // Marketplace interactive state
  const [workspaceTab, setWorkspaceTab] = useState<'catalog' | 'buyer' | 'seller'>('catalog');
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Toutes');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'relevance' | 'price_asc' | 'price_desc' | 'rating'>('relevance');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  // Modals: Detail & RFQ
  const [detailItem, setDetailItem] = useState<MarketItemRecord | null>(null);
  const [b2bModalItem, setB2bModalItem] = useState<MarketItemRecord | null>(null);
  const [sellerRfqOpen, setSellerRfqOpen] = useState<boolean>(false);
  const [rfqItem, setRfqItem] = useState<MarketItemRecord | null>(null);
  const [rfqForm, setRfqForm] = useState({
    buyerName: '',
    buyerContact: '',
    quantity: '',
    targetPrice: '',
    incoterm: 'Livraison locale / Ex-Works',
    note: '',
    cvUrl: '',
    checkIn: '',
    checkOut: '',
    guests: '2',
    rccm: '',
    executionDelay: '',
  });
  const [toast, setToast] = useState<string | null>(null);

  // Seller Publish Form
  const [publishForm, setPublishForm] = useState({
    category: '',
    title: '',
    supplier: '',
    territory: activeTerritoryName,
    priceLabel: '',
    priceNumeric: '',
    tieredPrice: '',
    moq: '',
    leadTime: 'Sous 5 jours',
    spec: '',
    description: '',
    imageUrl: '/images/danyi-marche.jpg',
  });

  useEffect(() => {
    void fetchFromSupabaseTable<Record<string, unknown>>('marketplace_requests', '?order=created_at.desc&limit=30').then((rows) => {
      if (!rows || rows.length === 0) return;
      const mapped: MarketOrderRecord[] = rows.map((r, idx) => ({
        id: String(r.id ?? `sb-req-${idx}`),
        marketId: (r.market_id as MarketplaceId) || 'products',
        itemId: String(r.item_id || ''),
        itemTitle: String(r.item_title || ''),
        supplier: String(r.supplier || ''),
        buyerName: String(r.buyer_name || ''),
        buyerContact: String(r.buyer_contact || ''),
        quantity: String(r.quantity || ''),
        targetPrice: String(r.target_price || ''),
        incoterm: String((r.payload as Record<string, unknown>)?.incoterm || 'Standard'),
        note: String((r.payload as Record<string, unknown>)?.note || ''),
        status: 'Envoyée au fournisseur',
        createdAt: String(r.created_at || new Date().toISOString()).slice(0, 10),
      }));
      setOrders(mapped);
    });
  }, []);

  useEffect(() => {
    setActiveMarketId(initialMarketId);
  }, [initialMarketId]);

  useEffect(() => {
    setSelectedCategory('Toutes');
    setWorkspaceTab('catalog');
    setQuery('');
    setCompareIds([]);
    setCompareOpen(false);
  }, [activeMarketId]);

  const activeMarket = useMemo(
    () => MARKET_DEFINITIONS.find((m) => m.id === activeMarketId) || null,
    [activeMarketId]
  );

  const selectMarket = (id: MarketplaceId | null) => {
    setActiveMarketId(id);
    if (onMarketUrlChange) onMarketUrlChange(id);
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const filteredItems = useMemo(() => {
    if (!activeMarket) return [];
    const q = query.trim().toLowerCase();
    let list = items.filter((it) => it.marketId === activeMarket.id);
    if (selectedCategory !== 'Toutes') {
      list = list.filter((it) => it.category === selectedCategory);
    }
    if (verifiedOnly) {
      list = list.filter((it) => it.verified);
    }
    if (q) {
      list = list.filter(
        (it) =>
          it.title.toLowerCase().includes(q) ||
          it.supplier.toLowerCase().includes(q) ||
          it.territory.toLowerCase().includes(q) ||
          it.spec.toLowerCase().includes(q) ||
          it.description.toLowerCase().includes(q)
      );
    }
    if (sortBy === 'price_asc') {
      list = [...list].sort((a, b) => a.priceNumeric - b.priceNumeric);
    } else if (sortBy === 'price_desc') {
      list = [...list].sort((a, b) => b.priceNumeric - a.priceNumeric);
    } else if (sortBy === 'rating') {
      list = [...list].sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [activeMarket, items, selectedCategory, verifiedOnly, query, sortBy]);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 4) {
        showToast('Vous pouvez comparer jusqu’à 4 offres simultanément.');
        return prev;
      }
      return [...prev, id];
    });
  };

  const comparedItems = useMemo(
    () => items.filter((it) => compareIds.includes(it.id)),
    [items, compareIds]
  );

  const handleSubmitRfq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rfqItem || !rfqForm.buyerName.trim() || !rfqForm.buyerContact.trim()) return;
    const record: MarketOrderRecord = {
      id: `rfq-${Date.now()}`,
      marketId: rfqItem.marketId,
      itemId: rfqItem.id,
      itemTitle: rfqItem.title,
      supplier: rfqItem.supplier,
      buyerName: rfqForm.buyerName.trim(),
      buyerContact: rfqForm.buyerContact.trim(),
      quantity: rfqForm.quantity.trim() || rfqItem.moq,
      targetPrice: rfqForm.targetPrice.trim() || rfqItem.priceLabel,
      incoterm: rfqForm.incoterm,
      note: rfqForm.note.trim(),
      status: 'Envoyée au fournisseur',
      createdAt: new Date().toLocaleDateString('fr-FR'),
    };
    const nextOrders = [record, ...orders];
    setOrders(nextOrders);
    try {
      writeLocalCache(ORDERS_KEY, nextOrders);
    } catch {
      // ignore
    }
    void persistToSupabaseTable('marketplace_requests', {
      market_id: record.marketId,
      item_id: record.itemId,
      item_title: record.itemTitle,
      supplier: record.supplier,
      buyer_name: record.buyerName,
      buyer_contact: record.buyerContact,
      quantity: record.quantity,
      target_price: record.targetPrice,
      workflow_type: rfqItem.marketId === 'careers' ? 'ats_application' : rfqItem.marketId === 'tourism' ? 'tourism_booking' : rfqItem.marketId === 'opportunities' ? 'b2g_tender' : 'rfq',
      payload: { incoterm: record.incoterm, note: record.note, cvUrl: rfqForm.cvUrl, checkIn: rfqForm.checkIn, checkOut: rfqForm.checkOut, guests: rfqForm.guests, rccm: rfqForm.rccm, executionDelay: rfqForm.executionDelay },
    });
    setRfqItem(null);
    setRfqForm({
      buyerName: '',
      buyerContact: '',
      quantity: '',
      targetPrice: '',
      incoterm: 'Livraison locale / Ex-Works',
      note: '',
      cvUrl: '',
      checkIn: '',
      checkOut: '',
      guests: '2',
      rccm: '',
      executionDelay: '',
    });
    showToast('Demande de devis (RFQ) transmise au fournisseur et enregistrée dans votre Espace Acheteur.');
  };

  const handlePublishListing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMarket || !publishForm.title.trim() || !publishForm.supplier.trim()) return;
    const numPrice = parseInt(publishForm.priceNumeric.replace(/\D/g, ''), 10) || 0;
    const created: MarketItemRecord = {
      id: `usr-${Date.now()}`,
      marketId: activeMarket.id,
      category: publishForm.category || activeMarket.categories[1] || 'Général',
      title: publishForm.title.trim(),
      supplier: publishForm.supplier.trim(),
      supplierYears: 1,
      responseRate: '100 % · Nouveau',
      rating: 5.0,
      reviewsCount: 1,
      territory: publishForm.territory.trim() || activeTerritoryName,
      priceLabel: publishForm.priceLabel.trim() || 'Sur devis',
      priceNumeric: numPrice,
      tieredPrice: publishForm.tieredPrice.trim() || undefined,
      moq: publishForm.moq.trim() || 'MOQ : 1 unité',
      leadTime: publishForm.leadTime.trim() || 'Sous 5 jours',
      spec: publishForm.spec.trim() || 'Spécification standard',
      imageUrl: publishForm.imageUrl || '/images/danyi-marche.jpg',
      description: publishForm.description.trim() || 'Offre publiée directement depuis l’Espace Vendeur NENYO.',
      certifications: ['Publié via Espace Vendeur'],
      verified: true,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    const nextItems = [created, ...items];
    setItems(nextItems);
    try {
      writeLocalCache(ITEMS_KEY, nextItems);
    } catch {
      // ignore
    }
    void persistToSupabaseTable('marketplace_listings', {
      market_id: created.marketId,
      title: created.title,
      supplier: created.supplier,
      territory: created.territory,
      price_label: created.priceLabel,
      moq: created.moq,
      spec: created.spec,
    });
    setPublishForm({
      category: '',
      title: '',
      supplier: '',
      territory: activeTerritoryName,
      priceLabel: '',
      priceNumeric: '',
      tieredPrice: '',
      moq: '',
      leadTime: 'Sous 5 jours',
      spec: '',
      description: '',
      imageUrl: '/images/danyi-marche.jpg',
    });
    setWorkspaceTab('catalog');
    showToast(`Votre offre a été publiée sur ${activeMarket.brandName}.`);
  };

  // =========================================================================
  // VUE 1 : RÉSEAU DES 12 MARKETPLACES INDÉPENDANTES (/markets)
  // =========================================================================
  if (!activeMarket) {
    const q = hubSearch.trim().toLowerCase();
    const featuredOffers = (q
      ? items.filter((it) =>
          `${it.title} ${it.supplier} ${it.category} ${it.territory}`.toLowerCase().includes(q)
        )
      : items
    ).filter((it) => {
      const blob = `${it.title} ${it.category} ${it.moq}`.toLowerCase();
      if (aliFilter === 'agro') return /café|cafe|cacao|gari|manioc|miel|agro/.test(blob);
      if (aliFilter === 'equip') return /solaire|machine|équip|equip|pompe|moulin|panneau/.test(blob);
      if (aliFilter === 'b2b') return /moq|tonne|sac|lot|gros/.test(blob);
      if (aliFilter === 'verifie') return Boolean(it.verified);
      return true;
    });

    return (
      <div className="v14-mkt-hub">
        {/* BARRE SUPÉRIEURE STYLE ALIBABA (PRODUITS VISIBLES DÈS LE 1ER ÉCRAN) */}
        <div className="v28-ali-shell">
          <div className="v28-ali-tabs" role="tablist">
            {[
              { id: 'produits', label: 'Produits' },
              { id: 'fabricants', label: 'Fabricants' },
              { id: 'b2b', label: 'B2B / B2G' },
              { id: 'mondial', label: 'Mondial' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={aliMode === t.id}
                className={`v28-ali-tab ${aliMode === t.id ? 'active' : ''}`}
                onClick={() => {
                  setAliMode(t.id as typeof aliMode);
                  if (t.id === 'b2b') setAliFilter('b2b');
                  else if (t.id === 'produits') setAliFilter('all');
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="v28-ali-search">
            <Search size={16} color="#ea580c" />
            <input
              type="search"
              value={hubSearch}
              onChange={(e) => setHubSearch(e.target.value)}
              placeholder="Rechercher café, cacao, solaire, gari, Danyi…"
            />
            <button
              type="button"
              className="v28-ali-search-btn"
              onClick={() => {
                if (featuredOffers[0]) selectMarket(featuredOffers[0].marketId);
              }}
            >
              Chercher
            </button>
          </div>

          <div className="v28-ali-quick">
            <button type="button" onClick={() => setAliFilter('all')}>
              <strong>12</strong>
              <span>Catégories</span>
            </button>
            <button type="button" onClick={() => setSellerRfqOpen(true)}>
              <strong>RFQ</strong>
              <span>Vendeur / Devis</span>
            </button>
            <button type="button" onClick={() => { setChatSupplier(featuredOffers[0]?.supplier || 'Coopérative NENYO'); setChatOpen(true); }}>
              <strong>Chat ({Object.values(chatMessages).reduce((a, l) => a + l.length, 0)})</strong>
              <span>Fournisseurs</span>
            </button>
            <button type="button" onClick={() => setCartOpen(true)}>
              <strong>Panier ({cartTotalCount})</strong>
              <span>Commande</span>
            </button>
          </div>

          <div className="v28-ali-pills">
            {[
              { id: 'all', label: `Tous (${items.length})` },
              { id: 'verifie', label: 'Vérifiés' },
              { id: 'agro', label: 'Agro & Terroir' },
              { id: 'equip', label: 'Équipements' },
              { id: 'b2b', label: 'Paliers MOQ' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                className={`v28-ali-pill ${aliFilter === p.id ? 'active' : ''}`}
                onClick={() => setAliFilter(p.id as typeof aliFilter)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* GRILLE PRODUITS DENSE 2 COLONNES STYLE ALIBABA */}
        <section className="v28-ali-grid-sec">
          <div className="v18-section-head" style={{ marginBottom: 8 }}>
            <div>
              <span className="v18-sec-kicker">SOURCING EN DIRECT · {aliMode.toUpperCase()}</span>
              <h2>{q ? `Résultats pour « ${hubSearch} » (${featuredOffers.length})` : `${featuredOffers.length} offres disponibles`}</h2>
            </div>
            {(q || aliFilter !== 'all') && (
              <button type="button" className="v18-clear-btn" onClick={() => { setHubSearch(''); setAliFilter('all'); }}>
                Tout voir
              </button>
            )}
          </div>
          {featuredOffers.length === 0 ? (
            <div className="v18-empty-box">Aucune offre ne correspond à ce filtre. Essayez « Tous » ou « café ».</div>
          ) : (
            <div className="v28-ali-grid">
              {featuredOffers.map((it) => {
                const parentMkt = MARKET_DEFINITIONS.find((md) => md.id === it.marketId);
                const smartImg = pickSmartProductImage(it.title, it.category, it.imageUrl);
                return (
                  <article key={it.id} className="v28-ali-card" onClick={() => setB2bModalItem(it)}>
                    <div className="v28-ali-media">
                      <img src={smartImg} alt={it.title} loading="lazy" />
                      <span className="v28-ali-price-pill">{it.priceLabel}</span>
                      {it.verified && (
                        <span className="v28-ali-ver">
                          <CheckCircle2 size={10} /> Vérifié
                        </span>
                      )}
                    </div>
                    <div className="v28-ali-body">
                      <div className="v28-ali-cat" style={{ color: parentMkt?.accent || '#4c1d95' }}>
                        {parentMkt?.brandName || it.category}
                      </div>
                      <h3>{it.title}</h3>
                      <div className="v28-ali-moq">{it.moq.toLowerCase().startsWith('moq') ? it.moq : `MOQ : ${it.moq}`}</div>
                      <div className="v28-ali-loc"><MapPin size={10} /> {it.territory} · <strong>Score {computeTrustScore(Boolean(it.verified), it.supplier)}/100</strong></div>
                      <div className="v28-ali-actions">
                        <button
                          type="button"
                          className="v28-btn-cart"
                          onClick={(e) => {
                            e.stopPropagation();
                            addToCart({ id: it.id, title: it.title, priceLabel: it.priceLabel, supplier: it.supplier });
                          }}
                        >
                          + Panier
                        </button>
                        <button
                          type="button"
                          className="v28-btn-rfq"
                          onClick={(e) => {
                            e.stopPropagation();
                            setChatSupplier(it.supplier);
                            setChatOpen(true);
                          }}
                        >
                          Message
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {cartOpen && (
            <div className="v273-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setCartOpen(false)}>
              <div className="v273-modal" onClick={(e) => e.stopPropagation()} style={{ padding: 18 }}>
                <div className="v273-modal-head">
                  <h3>Panier &amp; Demande groupée ({cartTotalCount})</h3>
                  <button type="button" className="v273-modal-close" onClick={() => setCartOpen(false)}>×</button>
                </div>
                {cartItems.length === 0 ? (
                  <p style={{ fontSize: '0.85rem', color: '#6b6580' }}>Votre panier est vide. Appuyez sur « + Panier » sur n’importe quel produit.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {cartItems.map((ci) => (
                      <div key={ci.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, padding: '8px 10px', borderRadius: 10, background: '#f8f7fc', border: '1px solid #ede9fe' }}>
                        <div style={{ flex: 1 }}>
                          <strong style={{ fontSize: '0.82rem', display: 'block' }}>{ci.title}</strong>
                          <span style={{ fontSize: '0.72rem', color: '#6b6580' }}>{ci.priceLabel} · {ci.supplier}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <button type="button" className="v273-action-btn" onClick={() => updateCartQty(ci.id, -1)}>−</button>
                          <strong style={{ fontSize: '0.82rem' }}>{ci.qty}</strong>
                          <button type="button" className="v273-action-btn" onClick={() => updateCartQty(ci.id, 1)}>+</button>
                        </div>
                      </div>
                    ))}
                    <button
                      type="button"
                      className="v273-action-btn primary"
                      style={{ justifyContent: 'center', padding: '10px 14px', marginTop: 6 }}
                      onClick={() => { setCartOpen(false); window.print(); }}
                    >
                      Générer bon de commande / Proforma PDF
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {chatOpen && (
            <div className="v273-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setChatOpen(false)}>
              <div className="v273-modal" onClick={(e) => e.stopPropagation()} style={{ padding: 18 }}>
                <div className="v273-modal-head">
                  <div>
                    <span className="v12-tag-purple">Messagerie B2B · Direct</span>
                    <h3 style={{ marginTop: 4 }}>{chatSupplier || 'Fournisseur'}</h3>
                  </div>
                  <button type="button" className="v273-modal-close" onClick={() => setChatOpen(false)}>×</button>
                </div>
                <div className="v281-chat-thread">
                  {(chatMessages[chatSupplier] || []).length === 0 ? (
                    <p style={{ fontSize: '0.8rem', color: '#6b6580', margin: 0 }}>
                      Posez votre question (paliers MOQ, délai de livraison, certificat export, échantillon).
                    </p>
                  ) : (
                    (chatMessages[chatSupplier] || []).map((m) => (
                      <div key={m.id} className={`v281-chat-bubble ${m.from}`}>
                        <div>{m.text}</div>
                        <small>{m.from === 'acheteur' ? 'Vous' : chatSupplier} · {m.at}</small>
                      </div>
                    ))
                  )}
                </div>
                <form className="v281-chat-form" onSubmit={sendSupplierMsg}>
                  <input
                    type="text"
                    required
                    placeholder="Écrire au fournisseur (ex : tarif pour 50 sacs ?)..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                  />
                  <button type="submit" className="v28-btn-cart" style={{ padding: '8px 14px' }}>Envoyer</button>
                </form>
              </div>
            </div>
          )}
        </section>

        <PromoSpotlightStrip
          territoryName={activeTerritoryName}
          sectionTitle="Campagnes & vitrines à la une"
          onSelectTarget={(mid) => selectMarket(mid as MarketplaceId)}
        />

        <div className="v18-section-head" style={{ marginTop: 18 }}>
          <div>
            <span className="v18-sec-kicker">RÉPERTOIRE COMPLET</span>
            <h2>Les 12 plateformes indépendantes NENYO</h2>
          </div>
        </div>
        <div className="v14-verticals-grid">
          {MARKET_DEFINITIONS.map((m) => {
            const Icon = m.icon;
            const count = items.filter((it) => it.marketId === m.id).length;
            return (
              <button
                key={m.id}
                type="button"
                className="v14-vertical-card"
                onClick={() => selectMarket(m.id)}
              >
                <div className="v14-vertical-top">
                  <span className="v14-vertical-icon" style={{ background: `${m.accent}18`, color: m.accent }}>
                    <Icon size={20} />
                  </span>
                  <span className="v14-vertical-code" style={{ color: m.accent }}>
                    {m.code}
                  </span>
                </div>
                <div className="v14-vertical-brand">{m.brandName}</div>
                <div className="v14-vertical-name">{isEn ? m.nameEn : m.nameFr}</div>
                <p className="v14-vertical-desc">{isEn ? m.taglineEn : m.taglineFr}</p>
                <div className="v15-models-row">
                  {m.models.map((mod) => (
                    <span key={mod} className="v15-model-chip">{mod}</span>
                  ))}
                </div>
                <div className="v14-vertical-foot">
                  <span>{count} offre{count > 1 ? 's' : ''} · {getMarketSubdomain(m.id)}</span>
                  <strong style={{ color: m.accent }}>
                    Ouvrir le site autonome <ArrowRight size={14} />
                  </strong>
                </div>
              </button>
            );
          })}
        </div>
        <B2BProductDetailModal
          open={Boolean(b2bModalItem)}
          item={b2bModalItem}
          resolvedImageUrl={b2bModalItem ? pickSmartProductImage(b2bModalItem.title, b2bModalItem.category, b2bModalItem.imageUrl) : ''}
          subdomain={b2bModalItem ? getMarketSubdomain(b2bModalItem.marketId) : 'trade.nenyo.africa'}
          trustScore={b2bModalItem ? computeTrustScore(Boolean(b2bModalItem.verified), b2bModalItem.supplier) : 70}
          onClose={() => setB2bModalItem(null)}
          onAddToCart={(selectedQty, unitPriceXof, variantLabel) => {
            if (!b2bModalItem) return;
            addToCart({
              id: `${b2bModalItem.id}-${variantLabel}`,
              title: `${b2bModalItem.title} (${variantLabel} × ${selectedQty})`,
              priceLabel: `${Math.round(unitPriceXof).toLocaleString('fr-FR')} FCFA`,
              supplier: b2bModalItem.supplier,
            });
            showToast(`Ajouté au panier : ${selectedQty} × ${variantLabel}`);
          }}
          onOpenChat={(supplier) => {
            setB2bModalItem(null);
            setChatSupplier(supplier);
            setChatOpen(true);
          }}
        />
        <B2BSellerRfqDashboard open={sellerRfqOpen} onClose={() => setSellerRfqOpen(false)} />
        <SupplierStorefrontModal
          open={Boolean(storefrontSupplier)}
          supplierName={storefrontSupplier || ''}
          territory={items.find((x) => x.supplier === storefrontSupplier)?.territory || activeTerritoryName}
          verified={Boolean(items.find((x) => x.supplier === storefrontSupplier)?.verified)}
          marketBrand={
            MARKET_DEFINITIONS.find((md) => md.id === items.find((x) => x.supplier === storefrontSupplier)?.marketId)?.brandName || 'NENYO Market'
          }
          accent={
            MARKET_DEFINITIONS.find((md) => md.id === items.find((x) => x.supplier === storefrontSupplier)?.marketId)?.accent || '#5B2D8E'
          }
          offers={items
            .filter((x) => x.supplier === storefrontSupplier)
            .map((x) => ({
              id: x.id,
              title: x.title,
              category: x.category,
              priceLabel: x.priceLabel,
              moq: x.moq,
              imageUrl: x.imageUrl,
              verified: x.verified,
              territory: x.territory,
            }))}
          onClose={() => setStorefrontSupplier(null)}
          onSelectOffer={(offerId) => {
            const target = items.find((x) => x.id === offerId);
            if (target) {
              selectMarket(target.marketId);
              setDetailItem(target);
            }
          }}
          onRequestQuote={(offerId) => {
            const target = items.find((x) => x.id === offerId);
            if (target) {
              selectMarket(target.marketId);
              setRfqItem(target);
            }
          }}
        />
      </div>
    );
  }

  // =========================================================================
  // VUE 2 : PLATEFORME MARKETPLACE INDÉPENDANTE (STYLE ALIBABA / B2B PRO)
  // =========================================================================
  const MarketIcon = activeMarket.icon;
  const marketOrders = orders.filter((o) => o.marketId === activeMarket.id);

  return (
    <div className="v14-platform-root">
      {/* BARRE INTER-MARKETPLACES (PASSERELLES INSTANTANÉES) */}
      <div className="v14-switcher-bar">
        <button type="button" className="v14-back-hub-btn" onClick={() => selectMarket(null)}>
          <ArrowLeft size={14} /> Toutes les 12 marketplaces
        </button>
        <div className="v14-switcher-pills">
          {MARKET_DEFINITIONS.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`v14-switcher-pill ${m.id === activeMarket.id ? 'active' : ''}`}
              style={m.id === activeMarket.id ? { background: m.accent, borderColor: m.accent } : undefined}
              onClick={() => selectMarket(m.id)}
            >
              {m.brandName}
            </button>
          ))}
        </div>
      </div>

      {/* EN-TÊTE COMMERCIALE DÉDIÉE À CETTE MARKETPLACE */}
      <header className="v14-platform-hero" style={{ background: activeMarket.heroBg }}>
        <div className="v14-platform-hero-top">
          <div className="v14-platform-identity">
            <span className="v14-platform-logo">
              <MarketIcon size={22} />
            </span>
            <div>
              <div className="v14-platform-kicker">
                {activeMarket.code} · {getMarketSubdomain(activeMarket.id)} · /markets/{activeMarket.id}
              </div>
              <h1>{activeMarket.brandName}</h1>
              <button
                type="button"
                className="v14-switcher-pill"
                style={{ marginTop: 6, background: 'rgba(255,255,255,0.16)', color: '#fff', borderColor: 'rgba(255,255,255,0.32)', fontSize: '0.72rem' }}
                onClick={() => {
                  const shareUrl = `${window.location.origin}/markets/${activeMarket.id}`;
                  if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(shareUrl).catch(() => {});
                  }
                  showToast(`Lien autonome copié : ${shareUrl}`);
                }}
              >
                Copier le lien direct →
              </button>
            </div>
          </div>

          {/* NAVIGATION INTERNE DE LA MARKETPLACE : CATALOGUE / ACHETEUR / VENDEUR */}
          <div className="v14-workspace-switch">
            <button
              type="button"
              className={`v14-ws-btn ${workspaceTab === 'catalog' ? 'active' : ''}`}
              onClick={() => setWorkspaceTab('catalog')}
            >
              <Package size={14} /> Catalogue ({filteredItems.length})
            </button>
            <button
              type="button"
              className={`v14-ws-btn ${workspaceTab === 'buyer' ? 'active' : ''}`}
              onClick={() => setWorkspaceTab('buyer')}
            >
              <ClipboardList size={14} /> Espace Acheteur ({marketOrders.length})
            </button>
            <button
              type="button"
              className={`v14-ws-btn seller ${workspaceTab === 'seller' ? 'active' : ''}`}
              onClick={() => setWorkspaceTab('seller')}
            >
              <Plus size={14} /> Espace Vendeur
            </button>
          </div>
        </div>

        <p className="v14-platform-tagline">{isEn ? activeMarket.taglineEn : activeMarket.taglineFr}</p>

        {/* MOTEUR DE RECHERCHE PROFESSIONNEL B2B */}
        {workspaceTab === 'catalog' && (
          <div className="v14-b2b-search-bar">
            <Search size={18} className="v14-b2b-search-icon" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Rechercher sur ${activeMarket.brandName} (produit, fournisseur, MOQ, territoire...)`}
            />
            <button
              type="button"
              className="v14-b2b-search-cta"
              style={{ background: activeMarket.accent }}
            >
              Rechercher
            </button>
          </div>
        )}
      </header>

      {toast && (
        <div className="v14-toast">
          <CheckCircle2 size={16} />
          <span>{toast}</span>
        </div>
      )}

      {/* ==================== ESPACE MÉTIER PILOTE V22.0 ==================== */}
      {workspaceTab === 'catalog' && activeMarket.id === 'equipment' && (
        <EquipmentWorkspace territoryName={activeTerritoryName} onNotify={showToast} />
      )}
      {workspaceTab === 'catalog' && activeMarket.id === 'agri' && (
        <AgriWorkspace territoryName={activeTerritoryName} onNotify={showToast} />
      )}
      {workspaceTab === 'catalog' && activeMarket.id === 'services' && (
        <ServicesWorkspace territoryName={activeTerritoryName} onNotify={showToast} />
      )}
      {workspaceTab === 'catalog' && activeMarket.id === 'products' && (
        <ProductsWorkspace territoryName={activeTerritoryName} onNotify={showToast} />
      )}
      {workspaceTab === 'catalog' && activeMarket.id === 'logistics' && (
        <LogisticsWorkspace territoryName={activeTerritoryName} onNotify={showToast} />
      )}
      {workspaceTab === 'catalog' && activeMarket.id === 'real_estate' && (
        <RealEstateWorkspace territoryName={activeTerritoryName} onNotify={showToast} />
      )}
      {workspaceTab === 'catalog' && activeMarket.id === 'careers' && (
        <CareersWorkspace territoryName={activeTerritoryName} onNotify={showToast} />
      )}
      {workspaceTab === 'catalog' && activeMarket.id === 'tourism' && (
        <TourismWorkspace territoryName={activeTerritoryName} onNotify={showToast} />
      )}
      {workspaceTab === 'catalog' && activeMarket.id === 'opportunities' && (
        <OpportunitiesWorkspace territoryName={activeTerritoryName} onNotify={showToast} />
      )}
      {workspaceTab === 'catalog' && activeMarket.id === 'learning' && (
        <LearningWorkspace territoryName={activeTerritoryName} onNotify={showToast} />
      )}
      {workspaceTab === 'catalog' && activeMarket.id === 'rent' && (
        <RentWorkspace territoryName={activeTerritoryName} onNotify={showToast} />
      )}
      {workspaceTab === 'catalog' && activeMarket.id === 'events' && (
        <EventsWorkspace territoryName={activeTerritoryName} onNotify={showToast} />
      )}

      {/* ==================== ONGLET 1 : CATALOGUE B2B PRO ==================== */}
      {workspaceTab === 'catalog' && (
        <>
          {/* TAXONOMIE CATÉGORIES + BARRE DE FILTRES PRO */}
          <div className="v14-taxonomy-bar">
            <div className="v14-cat-pills">
              {activeMarket.categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`v14-cat-pill ${selectedCategory === cat ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="v14-filters-row">
              <label className="v14-verified-toggle">
                <input
                  type="checkbox"
                  checked={verifiedOnly}
                  onChange={(e) => setVerifiedOnly(e.target.checked)}
                />
                <ShieldCheck size={14} /> Fournisseurs vérifiés uniquement
              </label>

              <div className="v14-sort-wrap">
                <SlidersHorizontal size={14} />
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)}>
                  <option value="relevance">Trier : Pertinence</option>
                  <option value="price_asc">Prix : Croissant</option>
                  <option value="price_desc">Prix : Décroissant</option>
                  <option value="rating">Meilleures notes</option>
                </select>
              </div>

              {compareIds.length > 0 && (
                <button
                  type="button"
                  className="v14-compare-trigger"
                  onClick={() => setCompareOpen((v) => !v)}
                >
                  <GitCompare size={14} /> Comparer ({compareIds.length})
                </button>
              )}
            </div>
          </div>

          {/* TIROIR DE COMPARAISON CÔTE À CÔTE (STYLE ALIBABA) */}
          {compareOpen && comparedItems.length > 0 && (
            <div className="v14-compare-panel">
              <div className="v14-compare-head">
                <strong>
                  <GitCompare size={15} /> Comparateur professionnel ({comparedItems.length} offres)
                </strong>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="v14-link-sm" onClick={() => setCompareIds([])}>
                    Vider
                  </button>
                  <button type="button" className="v14-link-sm" onClick={() => setCompareOpen(false)}>
                    Fermer
                  </button>
                </div>
              </div>
              <div className="v14-compare-table-wrap">
                <table className="v14-compare-table">
                  <thead>
                    <tr>
                      <th>Critère</th>
                      {comparedItems.map((it) => (
                        <th key={it.id}>{it.title}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Prix unitaire</td>
                      {comparedItems.map((it) => (
                        <td key={it.id}><strong>{it.priceLabel}</strong></td>
                      ))}
                    </tr>
                    <tr>
                      <td>Paliers / Gros</td>
                      {comparedItems.map((it) => (
                        <td key={it.id}>{it.tieredPrice || 'Sur devis'}</td>
                      ))}
                    </tr>
                    <tr>
                      <td>MOQ</td>
                      {comparedItems.map((it) => (
                        <td key={it.id}>{it.moq}</td>
                      ))}
                    </tr>
                    <tr>
                      <td>Fournisseur</td>
                      {comparedItems.map((it) => (
                        <td key={it.id}>{it.supplier} ({it.supplierYears} ans)</td>
                      ))}
                    </tr>
                    <tr>
                      <td>Territoire</td>
                      {comparedItems.map((it) => (
                        <td key={it.id}>{it.territory}</td>
                      ))}
                    </tr>
                    <tr>
                      <td>Délai</td>
                      {comparedItems.map((it) => (
                        <td key={it.id}>{it.leadTime}</td>
                      ))}
                    </tr>
                    <tr>
                      <td>Action</td>
                      {comparedItems.map((it) => (
                        <td key={it.id}>
                          <button
                            type="button"
                            className="v14-rfq-btn-sm"
                            onClick={() => setRfqItem(it)}
                          >
                            Demander devis
                          </button>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* GRILLE CATALOGUE PROFESSIONNELLE */}
          <div className="v14-catalog-grid">
            {filteredItems.length === 0 ? (
              <div className="v14-empty-box">
                <Filter size={22} />
                <p>Aucune offre ne correspond à vos filtres sur {activeMarket.brandName}.</p>
                <button
                  type="button"
                  className="v14-btn-dark"
                  onClick={() => {
                    setQuery('');
                    setSelectedCategory('Toutes');
                    setVerifiedOnly(false);
                  }}
                >
                  Réinitialiser les filtres
                </button>
              </div>
            ) : (
              filteredItems.map((item) => {
                const isCompared = compareIds.includes(item.id);
                return (
                  <article key={item.id} className="v14-product-card">
                    <div className="v14-product-media" onClick={() => setDetailItem(item)}>
                      <img src={item.imageUrl} alt={item.title} />
                      <span className="v14-media-cat">{item.category}</span>
                      {item.verified && (
                        <span className="v14-media-verified">
                          <ShieldCheck size={12} /> Vérifié · {item.supplierYears} ans
                        </span>
                      )}
                    </div>

                    <div className="v14-product-body">
                      <h3 className="v14-product-title" onClick={() => setDetailItem(item)}>
                        {item.title}
                      </h3>

                      <div className="v14-price-block">
                        <div className="v14-price-main">{item.priceLabel}</div>
                        <span className="v14-moq-pill">{item.moq}</span>
                      </div>

                      {item.tieredPrice && (
                        <div className="v14-tier-line">
                          <TrendingUp size={12} /> {item.tieredPrice}
                        </div>
                      )}

                      <div className="v14-spec-line">{item.spec}</div>

                      {/* BLOC FOURNISSEUR + LIEN GRAPHE TERRITORIAL */}
                      <div className="v14-supplier-box">
                        <div className="v14-supplier-name">
                          <Building2 size={13} /> {item.supplier}
                        </div>
                        <div className="v14-supplier-meta">
                          <span className="v14-rating">
                            <Star size={12} fill="#F59E0B" color="#F59E0B" /> {item.rating.toFixed(1)} ({item.reviewsCount})
                          </span>
                          <span>
                            <Clock size={12} /> {item.responseRate}
                          </span>
                        </div>
                        <div className="v14-origin-row">
                          <MapPin size={12} />
                          {item.territoryUnitId && onOpenTerritory ? (
                            <button
                              type="button"
                              className="v14-origin-link"
                              onClick={() => onOpenTerritory(item.territoryUnitId!)}
                            >
                              {item.territory} →
                            </button>
                          ) : (
                            <span>{item.territory}</span>
                          )}
                        </div>
                      </div>

                      <div className="v14-card-actions">
                        <button
                          type="button"
                          className="v14-rfq-primary"
                          style={{ background: activeMarket.accent }}
                          onClick={() => setRfqItem(item)}
                        >
                          <MessageSquare size={14} /> {isEn ? activeMarket.actionEn : activeMarket.actionFr}
                        </button>
                        <button
                          type="button"
                          className="v14-detail-btn"
                          onClick={() => setDetailItem(item)}
                        >
                          Fiche pro
                        </button>
                        <button
                          type="button"
                          className={`v14-compare-btn ${isCompared ? 'active' : ''}`}
                          onClick={() => toggleCompare(item.id)}
                          title="Comparer cette offre"
                        >
                          {isCompared ? <Check size={14} /> : <GitCompare size={14} />}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </>
      )}

      {/* ==================== ONGLET 2 : ESPACE ACHETEUR (RFQ & SUIVI) ==================== */}
      {workspaceTab === 'buyer' && (
        <div className="v14-workspace-panel">
          <div className="v14-ws-header">
            <div>
              <h2>Espace Acheteur — Mes RFQ, Devis & Commandes ({activeMarket.brandName})</h2>
              <p>Suivez vos demandes de cotation, négociations de prix par paliers et statuts fournisseurs.</p>
            </div>
            <button type="button" className="v14-btn-dark" onClick={() => setWorkspaceTab('catalog')}>
              Retour au catalogue
            </button>
          </div>

          {marketOrders.length === 0 ? (
            <div className="v14-empty-box">
              <ClipboardList size={24} />
              <p>Vous n’avez pas encore envoyé de demande de devis (RFQ) sur {activeMarket.brandName}.</p>
              <button type="button" className="v14-btn-dark" onClick={() => setWorkspaceTab('catalog')}>
                Explorer les fournisseurs
              </button>
            </div>
          ) : (
            <div className="v14-orders-list">
              {marketOrders.map((ord) => (
                <div key={ord.id} className="v14-order-card">
                  <div className="v14-order-top">
                    <span className="v14-order-status">{ord.status}</span>
                    <span className="v14-order-date">{ord.createdAt}</span>
                  </div>
                  <h3>{ord.itemTitle}</h3>
                  <div className="v14-order-meta">
                    <span><strong>Fournisseur :</strong> {ord.supplier}</span>
                    <span><strong>Quantité :</strong> {ord.quantity}</span>
                    <span><strong>Prix cible :</strong> {ord.targetPrice}</span>
                    <span><strong>Incoterm :</strong> {ord.incoterm}</span>
                  </div>
                  {ord.note && <p className="v14-order-note">« {ord.note} »</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================== ONGLET 3 : ESPACE VENDEUR (PUBLIER AU CATALOGUE) ==================== */}
      {workspaceTab === 'seller' && (
        <div className="v14-workspace-panel">
          <div className="v14-ws-header">
            <div>
              <h2>Espace Vendeur — Publier sur {activeMarket.brandName}</h2>
              <p>Ajoutez un produit, un lot de récolte, une machine ou une prestation avec prix par paliers et MOQ.</p>
            </div>
          </div>

          <form className="v14-seller-form" onSubmit={handlePublishListing}>
            <label>
              <span>Catégorie</span>
              <select
                value={publishForm.category}
                onChange={(e) => setPublishForm({ ...publishForm, category: e.target.value })}
              >
                {activeMarket.categories
                  .filter((c) => c !== 'Toutes')
                  .map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
              </select>
            </label>

            <label>
              <span>Titre commercial de l’offre *</span>
              <input
                type="text"
                required
                placeholder="Ex : Café Robusta Grade 1 — Lot export 5 tonnes"
                value={publishForm.title}
                onChange={(e) => setPublishForm({ ...publishForm, title: e.target.value })}
              />
            </label>

            <label>
              <span>Entreprise / Coopérative / Fournisseur *</span>
              <input
                type="text"
                required
                placeholder="Ex : Coopérative Agricole d’Atigba"
                value={publishForm.supplier}
                onChange={(e) => setPublishForm({ ...publishForm, supplier: e.target.value })}
              />
            </label>

            <label>
              <span>Territoire d’origine</span>
              <input
                type="text"
                value={publishForm.territory}
                onChange={(e) => setPublishForm({ ...publishForm, territory: e.target.value })}
              />
            </label>

            <label>
              <span>Prix affiché *</span>
              <input
                type="text"
                required
                placeholder="Ex : 2 200 FCFA / kg"
                value={publishForm.priceLabel}
                onChange={(e) => setPublishForm({ ...publishForm, priceLabel: e.target.value })}
              />
            </label>

            <label>
              <span>Prix numérique (FCFA, pour le tri)</span>
              <input
                type="number"
                placeholder="Ex : 2200"
                value={publishForm.priceNumeric}
                onChange={(e) => setPublishForm({ ...publishForm, priceNumeric: e.target.value })}
              />
            </label>

            <label>
              <span>Tarification dégressive (Paliers gros)</span>
              <input
                type="text"
                placeholder="Ex : ≥ 1 tonne : 2 000 FCFA/kg"
                value={publishForm.tieredPrice}
                onChange={(e) => setPublishForm({ ...publishForm, tieredPrice: e.target.value })}
              />
            </label>

            <label>
              <span>Quantité minimale (MOQ)</span>
              <input
                type="text"
                placeholder="Ex : MOQ : 500 kg"
                value={publishForm.moq}
                onChange={(e) => setPublishForm({ ...publishForm, moq: e.target.value })}
              />
            </label>

            <label className="v14-span-2">
              <span>{activeMarket.specLabelFr}</span>
              <input
                type="text"
                placeholder={activeMarket.specPlaceholder}
                value={publishForm.spec}
                onChange={(e) => setPublishForm({ ...publishForm, spec: e.target.value })}
              />
            </label>

            <label className="v14-span-2">
              <span>Description technique & conditions commerciales</span>
              <textarea
                rows={3}
                placeholder="Détaillez la qualité, l’emballage, les certificats et les modalités de livraison..."
                value={publishForm.description}
                onChange={(e) => setPublishForm({ ...publishForm, description: e.target.value })}
              />
            </label>

            <div className="v14-span-2" style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="v14-detail-btn" onClick={() => setWorkspaceTab('catalog')}>
                Annuler
              </button>
              <button type="submit" className="v14-rfq-primary" style={{ background: activeMarket.accent }}>
                <Plus size={15} /> Publier dans le catalogue {activeMarket.brandName}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ==================== MODALE FICHE PRODUIT / FOURNISSEUR DÉTAILLÉE ==================== */}
      {detailItem && (
        <div className="v14-modal-backdrop" onClick={() => setDetailItem(null)}>
          <div className="v14-modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="v14-modal-head">
              <div>
                <span className="v14-modal-kicker">{activeMarket.brandName} · {detailItem.category}</span>
                <h2>{detailItem.title}</h2>
              </div>
              <button type="button" className="v14-close-btn" onClick={() => setDetailItem(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="v14-detail-grid">
              <img src={detailItem.imageUrl} alt={detailItem.title} className="v14-detail-img" />
              <div className="v14-detail-info">
                <div className="v14-price-main" style={{ fontSize: '1.35rem' }}>{detailItem.priceLabel}</div>
                {detailItem.tieredPrice && (
                  <div className="v14-tier-line" style={{ marginTop: 4 }}>{detailItem.tieredPrice}</div>
                )}
                <p style={{ margin: '10px 0', fontSize: '0.88rem', lineHeight: 1.55, color: '#3A3552' }}>
                  {detailItem.description}
                </p>

                <div className="v14-spec-table">
                  <div><span>Fournisseur</span><strong>{detailItem.supplier}</strong></div>
                  <div><span>Ancienneté & Réponse</span><strong>{detailItem.supplierYears} ans · {detailItem.responseRate}</strong></div>
                  <div><span>MOQ</span><strong>{detailItem.moq}</strong></div>
                  <div><span>Délai d’expédition</span><strong>{detailItem.leadTime}</strong></div>
                  <div><span>Origine territoriale</span><strong>{detailItem.territory}</strong></div>
                  <div><span>Spécifications</span><strong>{detailItem.spec}</strong></div>
                </div>

                <div className="v14-cert-row">
                  {detailItem.certifications.map((c) => (
                    <span key={c} className="v14-cert-badge">
                      <Award size={12} /> {c}
                    </span>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="v14-rfq-primary"
                    style={{ background: activeMarket.accent }}
                    onClick={() => {
                      const target = detailItem;
                      setDetailItem(null);
                      setRfqItem(target);
                    }}
                  >
                    <MessageSquare size={15} /> Demander un devis (RFQ)
                  </button>
                  {detailItem.territoryUnitId && onOpenTerritory && (
                    <button
                      type="button"
                      className="v14-detail-btn"
                      onClick={() => {
                        const tid = detailItem.territoryUnitId!;
                        setDetailItem(null);
                        onOpenTerritory(tid);
                      }}
                    >
                      <Layers size={14} /> Voir le portail {detailItem.territory}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODALE RFQ / NÉGOCIATION B2B ==================== */}
      {rfqItem && (
        <div className="v14-modal-backdrop" onClick={() => setRfqItem(null)}>
          <div className="v14-modal-sheet compact" onClick={(e) => e.stopPropagation()}>
            <div className="v14-modal-head">
              <div>
                <span className="v14-modal-kicker">
                  {rfqItem.marketId === 'careers' ? 'CANDIDATURE ATS · NENYO TALENT' : rfqItem.marketId === 'tourism' ? 'RÉSERVATION SÉJOUR & DATES · NENYO TOURISM' : rfqItem.marketId === 'opportunities' ? 'SOUMISSION APPEL D\'OFFRES B2G · NENYO BUSINESS' : 'DEMANDE DE DEVIS & NÉGOCIATION (RFQ)'}
                </span>
                <h2>{rfqItem.title}</h2>
                <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: '#6B6580' }}>
                  Fournisseur : <strong>{rfqItem.supplier}</strong> · {rfqItem.priceLabel}
                </p>
              </div>
              <button type="button" className="v14-close-btn" onClick={() => setRfqItem(null)}>
                <X size={18} />
              </button>
            </div>

            <form className="v14-rfq-form" onSubmit={handleSubmitRfq}>
              <label>
                <span>Votre nom / Entreprise *</span>
                <input
                  type="text"
                  required
                  placeholder="Ex : Épiceries du Grand Kloto / Société..."
                  value={rfqForm.buyerName}
                  onChange={(e) => setRfqForm({ ...rfqForm, buyerName: e.target.value })}
                />
              </label>
              <label>
                <span>Téléphone WhatsApp ou Email *</span>
                <input
                  type="text"
                  required
                  placeholder="+228 90 ... ou email@domaine.com"
                  value={rfqForm.buyerContact}
                  onChange={(e) => setRfqForm({ ...rfqForm, buyerContact: e.target.value })}
                />
              </label>
              <div className="v14-rfq-row">
                <label>
                  <span>Quantité souhaitée</span>
                  <input
                    type="text"
                    placeholder={rfqItem.moq}
                    value={rfqForm.quantity}
                    onChange={(e) => setRfqForm({ ...rfqForm, quantity: e.target.value })}
                  />
                </label>
                <label>
                  <span>Prix cible (négociation)</span>
                  <input
                    type="text"
                    placeholder={rfqItem.priceLabel}
                    value={rfqForm.targetPrice}
                    onChange={(e) => setRfqForm({ ...rfqForm, targetPrice: e.target.value })}
                  />
                </label>
              </div>
              {rfqItem.marketId === 'careers' && (
                <label>
                  <span>Lien CV / LinkedIn / Portfolio *</span>
                  <input
                    type="text"
                    placeholder="https://... (CV PDF ou profil professionnel)"
                    value={rfqForm.cvUrl}
                    onChange={(e) => setRfqForm({ ...rfqForm, cvUrl: e.target.value })}
                  />
                </label>
              )}
              {rfqItem.marketId === 'tourism' && (
                <div className="v14-rfq-row">
                  <label>
                    <span>Date d’arrivée</span>
                    <input type="date" value={rfqForm.checkIn} onChange={(e) => setRfqForm({ ...rfqForm, checkIn: e.target.value })} />
                  </label>
                  <label>
                    <span>Date de départ</span>
                    <input type="date" value={rfqForm.checkOut} onChange={(e) => setRfqForm({ ...rfqForm, checkOut: e.target.value })} />
                  </label>
                </div>
              )}
              {rfqItem.marketId === 'opportunities' && (
                <div className="v14-rfq-row">
                  <label>
                    <span>NIF / RCCM de l’entreprise</span>
                    <input type="text" placeholder="Ex : TG-LFW-01-..." value={rfqForm.rccm} onChange={(e) => setRfqForm({ ...rfqForm, rccm: e.target.value })} />
                  </label>
                  <label>
                    <span>Délai d’exécution proposé</span>
                    <input type="text" placeholder="Ex : 45 jours ouvrés" value={rfqForm.executionDelay} onChange={(e) => setRfqForm({ ...rfqForm, executionDelay: e.target.value })} />
                  </label>
                </div>
              )}
              <label>
                <span>Mode de livraison / Incoterm</span>
                <select
                  value={rfqForm.incoterm}
                  onChange={(e) => setRfqForm({ ...rfqForm, incoterm: e.target.value })}
                >
                  <option>Livraison locale / Ex-Works</option>
                  <option>Livraison Lomé / Plateaux (DAP)</option>
                  <option>Export Port Autonome de Lomé (FOB)</option>
                  <option>Corridor CEDEAO / ZLECAf</option>
                </select>
              </label>
              <label>
                <span>Cahier des charges / Précisions</span>
                <textarea
                  rows={3}
                  placeholder="Précisez vos exigences de qualité, conditionnement, délai souhaité..."
                  value={rfqForm.note}
                  onChange={(e) => setRfqForm({ ...rfqForm, note: e.target.value })}
                />
              </label>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="v14-detail-btn" onClick={() => setRfqItem(null)}>
                  Annuler
                </button>
                <button type="submit" className="v14-rfq-primary" style={{ background: activeMarket.accent }}>
                  <CheckCircle2 size={15} /> Envoyer la RFQ au fournisseur
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
