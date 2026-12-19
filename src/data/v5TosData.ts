import { ModuleKey } from '../types/nenyo';

export interface CountryAdminSchema {
  iso2: string;
  country: string;
  flag: string;
  currency: string;
  levels: string[];
  pilotSlug: string;
  status: 'PILOTE ACTIF' | 'CONFIGURÉ' | 'PRÊT EXTENSION';
}

export interface InfrastructurePassport {
  passportId: string;
  name: string;
  type: 'Forage & Eau' | 'École' | 'Route & Piste' | 'Santé' | 'Énergie Solaire';
  territoryName: string;
  ltreePath: string;
  gps: string;
  builtYear: number;
  owner: string;
  contractor: string;
  fundingSource: string;
  costFcfa: number;
  capacity: string;
  status: 'Opérationnel' | 'Maintenance requise' | 'En chantier';
  dataCertification: 'Certifié Superviseur' | 'Déclaratif Terrain';
  lastMaintenance: string;
  incidentsCount: number;
  usageMetric: string;
}

export interface ProjectLifecycleStage {
  step: number;
  code: string;
  label: string;
  actor: string;
  description: string;
}

export interface SpecializedTrustMetric {
  id: string;
  domain: string;
  label: string;
  score: number;
  status: string;
  scopeNote: string;
}

export interface MarketplaceSpaceDef {
  id: string;
  name: string;
  logic: string;
  workflowType: 'Panier & Escrow' | 'Candidature & CV' | 'Devis & Réservation' | 'Calendrier & Caution' | 'RFQ & Cotation' | 'Orientation Partenaire';
  count: number;
}

export interface TosDomainDef {
  num: string;
  code: string;
  title: string;
  summary: string;
  priority: 'P0' | 'P1' | 'P2';
  targetModule: ModuleKey;
  workspace: 'citizen_territory' | 'marketplace_pro' | 'admin_governance' | 'gov_ecosystem';
  accent: string;
}

export const COUNTRY_TERRITORIAL_SCHEMAS: CountryAdminSchema[] = [
  {
    iso2: 'TG',
    country: 'Togo',
    flag: '🇹🇬',
    currency: 'FCFA (XOF)',
    levels: ['Région (5)', 'Préfecture (39)', 'Commune (117)', 'Canton', 'Village'],
    pilotSlug: 'nenyo.africa/tg/danyi',
    status: 'PILOTE ACTIF',
  },
  {
    iso2: 'ML',
    country: 'Mali',
    flag: '🇲🇱',
    currency: 'FCFA (XOF)',
    levels: ['Région (19)', 'Cercle (156)', 'Arrondissement', 'Commune (703)', 'Village / Fraction'],
    pilotSlug: 'nenyo.africa/ml/sikasso',
    status: 'CONFIGURÉ',
  },
  {
    iso2: 'SN',
    country: 'Sénégal',
    flag: '🇸🇳',
    currency: 'FCFA (XOF)',
    levels: ['Région (14)', 'Département (46)', 'Arrondissement', 'Commune', 'Village'],
    pilotSlug: 'nenyo.africa/sn/thies',
    status: 'CONFIGURÉ',
  },
  {
    iso2: 'CI',
    country: "Côte d'Ivoire",
    flag: '🇨🇮',
    currency: 'FCFA (XOF)',
    levels: ['District (14)', 'Région (31)', 'Département', 'Sous-préfecture', 'Commune / Village'],
    pilotSlug: 'nenyo.africa/ci/tonkpi',
    status: 'PRÊT EXTENSION',
  },
  {
    iso2: 'BJ',
    country: 'Bénin',
    flag: '🇧🇯',
    currency: 'FCFA (XOF)',
    levels: ['Département (12)', 'Commune (77)', 'Arrondissement (546)', 'Village / Quartier'],
    pilotSlug: 'nenyo.africa/bj/zou',
    status: 'PRÊT EXTENSION',
  },
  {
    iso2: 'GH',
    country: 'Ghana',
    flag: '🇬🇭',
    currency: 'GHS (Cedi)',
    levels: ['Region (16)', 'District / Municipality (261)', 'Community'],
    pilotSlug: 'nenyo.africa/gh/volta',
    status: 'PRÊT EXTENSION',
  },
  {
    iso2: 'NG',
    country: 'Nigeria',
    flag: '🇳🇬',
    currency: 'NGN (Naira)',
    levels: ['State (36 + FCT)', 'LGA (774)', 'Ward', 'Community'],
    pilotSlug: 'nenyo.africa/ng/ogun',
    status: 'PRÊT EXTENSION',
  },
];

export const INITIAL_INFRASTRUCTURE_PASSPORTS: InfrastructurePassport[] = [
  {
    passportId: 'NENYO-INF-TG-DNY-001',
    name: 'Forage Solaire Communautaire — Atigba Centre',
    type: 'Forage & Eau',
    territoryName: 'Canton Atigba · Commune Danyi 1',
    ltreePath: 'africa.west.tg.plateaux.danyi.danyi_1.atigba',
    gps: '7.1842° N, 0.7015° E',
    builtYear: 2025,
    owner: 'Mairie de Danyi 1 (Apéyémé)',
    contractor: 'Hydro-Plateaux SARL (NIF 1001842921)',
    fundingSource: 'Diaspora Danyi + Escrow NENYO',
    costFcfa: 6_800_000,
    capacity: '12 000 L / jour (pompe solaire 1,5 kW)',
    status: 'Opérationnel',
    dataCertification: 'Certifié Superviseur',
    lastMaintenance: '14/11/2026 — Contrôle débit & filtre OK',
    incidentsCount: 0,
    usageMetric: '420 ménages desservis quotidiennement',
  },
  {
    passportId: 'NENYO-INF-TG-DNY-002',
    name: 'École Primaire Publique — EPP Danyi-Wétropé',
    type: 'École',
    territoryName: 'Canton Danyi-Elavagnon · Commune Danyi 2',
    ltreePath: 'africa.west.tg.plateaux.danyi.danyi_2.elavagnon.wetrope',
    gps: '6.6421° N, 0.7423° E',
    builtYear: 2026,
    owner: "Association des Parents d'Élèves & Mairie Danyi 2",
    contractor: 'Collectif Maçons Wétropé & Quincaillerie Wétropé',
    fundingSource: 'Crowdfunding NENYO (75 % mobilisé)',
    costFcfa: 10_000_000,
    capacity: '3 salles de classe · 150 élèves',
    status: 'En chantier',
    dataCertification: 'Certifié Superviseur',
    lastMaintenance: 'Inspection 3-nœuds (UL + Préfecture)',
    incidentsCount: 0,
    usageMetric: 'Ouverture rentrée prochaine · 150 élèves attendus',
  },
  {
    passportId: 'NENYO-INF-TG-DNY-003',
    name: 'Piste Rurale de Désenclavement Apéyémé – Yikpa',
    type: 'Route & Piste',
    territoryName: 'Canton Yikpa · Commune Danyi 1',
    ltreePath: 'africa.west.tg.plateaux.danyi.danyi_1.yikpa',
    gps: '7.1960° N, 0.6884° E',
    builtYear: 2023,
    owner: 'Préfecture de Danyi / Travaux Publics',
    contractor: 'Coopérative Entretien Routier Plateaux',
    fundingSource: 'Budget Communal + Fonds Routier',
    costFcfa: 18_500_000,
    capacity: '9,4 km — Accès camions collecte café/cacao',
    status: 'Maintenance requise',
    dataCertification: 'Certifié Superviseur',
    lastMaintenance: '03/08/2026 — Ravinement signalé km 4,2',
    incidentsCount: 2,
    usageMetric: '1 850 tonnes de récoltes évacuées / an',
  },
  {
    passportId: 'NENYO-INF-TG-DNY-004',
    name: 'Mini-Centrale Solaire — Coopérative Café Kakpa',
    type: 'Énergie Solaire',
    territoryName: 'Canton Kakpa · Commune Danyi 1',
    ltreePath: 'africa.west.tg.plateaux.danyi.danyi_1.kakpa',
    gps: '7.1695° N, 0.7192° E',
    builtYear: 2025,
    owner: 'Coopérative Agricole de Kakpa',
    contractor: 'Solaire Togo Ingénierie',
    fundingSource: 'Partenaire Financier Agréé + Subvention',
    costFcfa: 14_200_000,
    capacity: '15 kWc + stockage batterie 40 kWh',
    status: 'Opérationnel',
    dataCertification: 'Certifié Superviseur',
    lastMaintenance: '01/12/2026 — Rendement panneaux 96 %',
    incidentsCount: 0,
    usageMetric: 'Séchage & décorticage café/gingembre 24h/24',
  },
];

export const PROJECT_LIFECYCLE_STAGES: ProjectLifecycleStage[] = [
  { step: 1, code: 'IDENT', label: 'Identification', actor: 'Citoyens / Villages', description: 'Signalement d’un besoin prioritaire géolocalisé' },
  { step: 2, code: 'FORM', label: 'Formulation', actor: 'Porteur / Mairie', description: 'Budget, bénéficiaires, localisation et études' },
  { step: 3, code: 'EVAL', label: 'Évaluation', actor: 'Comité Technique', description: 'Faisabilité, risques, conformité & validation' },
  { step: 4, code: 'FUND', label: 'Financement', actor: 'Diaspora / Bailleurs', description: 'Crowdfunding via partenaires agréés & Escrow' },
  { step: 5, code: 'EXEC', label: 'Exécution', actor: 'Prestataires locaux', description: 'Contrats, achats, jalons & dépenses tracées' },
  { step: 6, code: 'VERIF', label: 'Vérification', actor: '3 Nœuds Indépendants', description: 'Reçus, GPS, SHA-256 + contrôle humain terrain' },
  { step: 7, code: 'IMPACT', label: 'Résultats', actor: 'Observatoire / UL', description: 'Mesure bénéficiaires réels & indicateurs ODD' },
  { step: 8, code: 'CAPIT', label: 'Capitalisation', actor: 'Réseau NENYO', description: 'Rapport final & réplication vers d’autres territoires' },
];

export const SPECIALIZED_TRUST_INDICATORS: SpecializedTrustMetric[] = [
  {
    id: 'trust-identity',
    domain: 'NENYO ID',
    label: 'Identité & Appartenance Territoriale',
    score: 94,
    status: 'Vérifié (Canton & Diaspora)',
    scopeNote: 'Carte communautaire NENYO uniquement — ne remplace pas une pièce d’identité nationale.',
  },
  {
    id: 'trust-commerce',
    domain: 'NENYO ECONOMY',
    label: 'Réputation Commerciale & Livraisons',
    score: 91,
    status: '18 commandes livrées à temps',
    scopeNote: 'Indicateur strictement commercial (indépendant de l’accès aux services publics).',
  },
  {
    id: 'trust-projects',
    domain: 'NENYO DEVELOPMENT',
    label: 'Fiabilité d’Exécution & Justificatifs',
    score: 96,
    status: '100 % pièces vérifiées 3-nœuds',
    scopeNote: 'Basé sur la conformité documentaire et les contrôles terrain audités.',
  },
  {
    id: 'trust-data',
    domain: 'NENYO FIELD',
    label: 'Qualité des Données Terrain',
    score: 89,
    status: 'Relevés GPS validés superviseur',
    scopeNote: 'Distinction systématique entre données déclaratives et données certifiées.',
  },
];

export const MARKETPLACE_10_SPACES: MarketplaceSpaceDef[] = [
  { id: 'produits', name: 'Produits (Agro, Artisanat, B2B)', logic: 'MOQ 3 paliers + Trade Assurance', workflowType: 'Panier & Escrow', count: 142 },
  { id: 'emploi', name: 'Emploi & Recrutement', logic: 'Offres locales & diaspora, CV', workflowType: 'Candidature & CV', count: 38 },
  { id: 'services', name: 'Services & Artisans', logic: 'Prestations, devis, réservations', workflowType: 'Devis & Réservation', count: 64 },
  { id: 'evenements', name: 'Événements & Billetterie', logic: 'Festivals, forums, inscriptions', workflowType: 'Devis & Réservation', count: 19 },
  { id: 'locations', name: 'Locations (Logements, Engins, Terrains)', logic: 'Calendrier & caution partenaire', workflowType: 'Calendrier & Caution', count: 27 },
  { id: 'formations', name: 'Cours & Formations', logic: 'E-learning, certifications locales', workflowType: 'Devis & Réservation', count: 31 },
  { id: 'finance', name: 'Finance Partenaire Agréée', logic: 'Orientation IMF, banques & assurances', workflowType: 'Orientation Partenaire', count: 11 },
  { id: 'tourisme', name: 'Tourisme & Circuits Danyi', logic: 'Monastère Dzogbégan, cascades, guides', workflowType: 'Calendrier & Caution', count: 24 },
  { id: 'opportunites', name: 'Opportunity Exchange (B2B / RFQ)', logic: 'Appels d’offres, matières premières, partenariats', workflowType: 'RFQ & Cotation', count: 46 },
  { id: 'transport', name: 'Transport & Logistique', logic: 'Moto-Cargo Danyi, Bus Lomé, DHL/FedEx', workflowType: 'Devis & Réservation', count: 18 },
];

export const TOS_12_DOMAINS: TosDomainDef[] = [
  { num: '01', code: 'NENYO TERRITORIES', title: 'Référentiel Territorial & Géoportail', summary: 'Hiérarchie dynamique multi-pays (ltree), limites administratives, localités et cartes SIG.', priority: 'P0', targetModule: 'dashboard', workspace: 'citizen_territory', accent: '#5B2D8E' },
  { num: '02', code: 'NENYO PEOPLE', title: 'Personnes, Diaspora & Communautés', summary: 'Compte global multi-affiliations territoriales, généalogie, compétences et associations.', priority: 'P0', targetModule: 'identity', workspace: 'citizen_territory', accent: '#7C4A2D' },
  { num: '03', code: 'NENYO ECONOMY', title: 'Moteur Économique & 10 Marchés', summary: 'Moteur transactionnel commun : Produits B2B/B2C, Emploi, Services, RFQ & Opportunity Exchange.', priority: 'P1', targetModule: 'marketplace', workspace: 'marketplace_pro', accent: '#FF6B35' },
  { num: '04', code: 'NENYO DEVELOPMENT', title: 'Cycle de Vie Projets & Crowdfunding', summary: '8 étapes du besoin à la capitalisation, Escrow partie double et preuves co-signées 3 nœuds.', priority: 'P0', targetModule: 'crowdfunding', workspace: 'citizen_territory', accent: '#00966E' },
  { num: '05', code: 'NENYO CIVIC', title: 'Citoyenneté, E-Gov & Hub X-Road', summary: 'Démarches autorisées, signalements SIG confidentiels, budget participatif et connecteurs publics.', priority: 'P1', targetModule: 'gov_hub', workspace: 'gov_ecosystem', accent: '#B45309' },
  { num: '06', code: 'NENYO FINANCE', title: 'Services Financiers Partenaires', summary: 'Paiements via opérateurs agréés (Mixx, Flooz, MoMo, Wave, PAPSS) et orientation IMF/banques.', priority: 'P0', targetModule: 'wallet', workspace: 'citizen_territory', accent: '#0F766E' },
  { num: '07', code: 'NENYO KNOWLEDGE', title: 'Connaissance, Culture & Médias', summary: 'WebRadio, WebTV, archives culturelles, langues locales et formations territoriales.', priority: 'P1', targetModule: 'culture_media', workspace: 'citizen_territory', accent: '#9333EA' },
  { num: '08', code: 'NENYO LIVING', title: 'Vie Quotidienne, Tourisme & Mobilité', summary: 'Hébergements, circuits Danyi, événements, locations et annuaire de proximité.', priority: 'P1', targetModule: 'directories', workspace: 'citizen_territory', accent: '#2563EB' },
  { num: '09', code: 'NENYO INFRASTRUCTURE', title: 'Passeport Infrastructures & Field', summary: 'ID unique + QR code physique par forage/école/route, maintenance et collecte terrain hors ligne.', priority: 'P0', targetModule: 'infrastructure', workspace: 'citizen_territory', accent: '#059669' },
  { num: '10', code: 'NENYO INTELLIGENCE', title: 'Observatoire, Open Data & Résilience', summary: 'Indicateurs ODD, Local Economy Intelligence, alertes d’urgence et exports CSV/GeoJSON.', priority: 'P1', targetModule: 'observatory_ai', workspace: 'citizen_territory', accent: '#1D4ED8' },
  { num: '11', code: 'NENYO AI', title: 'Moteur IA Transversal & Yield Oracle', summary: 'AI Translate, Geo Intelligence, Document AI et prévisions agricoles sourcées avec incertitude.', priority: 'P2', targetModule: 'observatory_ai', workspace: 'citizen_territory', accent: '#8E2DE2' },
  { num: '12', code: 'NENYO PLATFORM', title: 'Administration Fédérée & Réplicateur', summary: 'Gouvernance 11 rôles, séparation des pouvoirs, KYB, audit SHA-256 et configuration multi-pays.', priority: 'P0', targetModule: 'admin_center', workspace: 'admin_governance', accent: '#0D0D2B' },
];
