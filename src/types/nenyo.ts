// NENYO V6.4 — Modèles métier canoniques de l'écosystème territorial panafricain (Propriété d'HorizonXpert)

export type DataVerificationStatus =
  | 'official'
  | 'verified'
  | 'pending_verification'
  | 'declared'
  | 'estimated'
  | 'demo';

export type AppSection = 'home' | 'territories' | 'economy' | 'projects' | 'account' | 'governance' | 'directory' | 'media' | 'admin';

export type UserRole =
  | 'visitor'
  | 'citizen'
  | 'organization'
  | 'collectivite'
  | 'superviseur'
  | 'admin_nenyo';

export type DashboardWorkspaceMode =
  | 'citizen'
  | 'diaspora'
  | 'entrepreneur'
  | 'village_admin'
  | 'collectivite'
  | 'association'
  | 'platform_admin';

export type AffiliationType = 'origin' | 'residence' | 'work' | 'investment' | 'civic';

export interface DataProvenance {
  status: DataVerificationStatus;
  source: string;
  updatedAt: string;
  uncertaintyNote?: string;
}

export interface CountryConfig {
  iso2: string;
  name: string;
  flag: string;
  currency: string;
  languages: string[];
  adminLevels: string[];
  pilotUnitId: string;
  pilotSlug: string;
  pilotName: string;
  deploymentStatus: 'pilot_active' | 'configured' | 'expansion_ready';
  paymentRails: string[];
}

export interface TerritorialFeatureFlags {
  crowdfunding: boolean;
  marketplace: boolean;
  infrastructures: boolean;
  publicServices: boolean;
  community: boolean;
  family: boolean;
  media: boolean;
  events: boolean;
  resources: boolean;
}

export interface TerritorialPortalConfig {
  accentColor?: string;
  motto?: string;
  emblemLabel?: string;
  bannerUrl?: string;
  history?: string;
  geographyAndClimate?: string;
  languagesSpoken?: string[];
  traditions?: string;
  featureFlags?: Partial<TerritorialFeatureFlags>;
}

export interface AdministrativeUnit {
  id: string;
  countryIso2: string;
  parentId: string | null;
  levelCode: string;
  levelLabel: string;
  isTraditional?: boolean;
  name: string;
  slug: string;
  chefLieu?: string;
  population?: number;
  areaKm2?: number;
  lat: number;
  lng: number;
  summary: string;
  cantonsOrSubdivisions?: string[];
  governanceBody?: string;
  keySectors?: string[];
  investmentHighlights?: string[];
  portalConfig?: TerritorialPortalConfig;
  provenance: DataProvenance;
}

export interface CommunityPlace {
  id: string;
  unitId: string;
  name: string;
  placeType: 'village' | 'canton' | 'quartier' | 'site_naturel' | 'marche';
  lat: number;
  lng: number;
  description: string;
  provenance: DataProvenance;
}

export interface PublicServiceRecord {
  id: string;
  unitId: string;
  relatedUnitIds?: string[];
  name: string;
  category: 'administration' | 'sante' | 'education' | 'securite' | 'etat_civil';
  locality: string;
  hours: string;
  servicesOffered: string[];
  contactNote: string;
  provenance: DataProvenance;
}

export interface InfrastructureAsset {
  id: string;
  qrCode: string;
  unitId: string;
  relatedUnitIds?: string[];
  locality: string;
  name: string;
  category: 'eau' | 'education' | 'sante' | 'route' | 'energie' | 'marche';
  condition: 'operational' | 'maintenance_needed' | 'out_of_service';
  lat: number;
  lng: number;
  lastInspection: string;
  managerNote?: string;
  provenance: DataProvenance;
}

export type ProjectLifecycleStage =
  | 'identification'
  | 'conception'
  | 'verification'
  | 'publication'
  | 'mobilisation'
  | 'execution'
  | 'evaluation';

export type ContributionType =
  | 'financiere'
  | 'materielle'
  | 'professionnelle'
  | 'intellectuelle'
  | 'relationnelle'
  | 'humaine'
  | 'commerciale';

export interface ProjectContributionRecord {
  id: string;
  projectId: string;
  contributorName: string;
  isAnonymous: boolean;
  type: ContributionType;
  amount?: number;
  currency?: string;
  description: string;
  message?: string;
  provider?: string;
  status: 'EN_ATTENTE_PSP' | 'CONFIRME_WEBHOOK' | 'ENGAGEMENT_DECLARE' | 'VALIDE_TERRAIN';
  createdAt: string;
}

export interface ProjectProofItem {
  id: string;
  title: string;
  date: string;
  location: string;
  gps: string;
  imageUrl?: string;
  sha256Hash?: string;
  validatorLevel?: string;
  status: DataVerificationStatus;
  note: string;
}

export interface ProjectRecord {
  id: string;
  unitId: string;
  relatedUnitIds?: string[];
  locality: string;
  title: string;
  sector: 'Éducation' | 'Eau & Énergie' | 'Agriculture' | 'Santé' | 'Routes & Mobilité';
  carrier: string;
  stage: ProjectLifecycleStage;
  targetAmount: number;
  mobilizedAmount: number;
  currency: string;
  contributorsCount: number;
  imageUrl: string;
  summary: string;
  beneficiaries: string;
  proofs: ProjectProofItem[];
  contributions?: ProjectContributionRecord[];
  investorBrief?: {
    problemStatement: string;
    businessModel: string;
    jobsDirect: number;
    jobsIndirect: number;
    maturityStage: 'etude' | 'pret_a_financer' | 'en_execution';
    fundingStatus: 'publie' | 'verifie' | 'en_recherche' | 'finance';
    socialImpactSummary: string;
  };
  provenance: DataProvenance;
}

export type ListingCategory =
  | 'product'
  | 'service'
  | 'job'
  | 'real_estate'
  | 'rental'
  | 'agriculture'
  | 'tourism'
  | 'training'
  | 'event'
  | 'opportunity';

export type ListingPublicationType =
  | 'vente'
  | 'achat_recherche'
  | 'devis'
  | 'offre_service'
  | 'location'
  | 'offre_emploi'
  | 'partenariat'
  | 'appel_projets'
  | 'evenement'
  | 'formation';

export interface BulkPriceTier {
  minQty: number;
  maxQty?: number;
  unitPriceFcfa: number;
  label: string;
}

export type ShippingCarrierId = 'moto_local' | 'bus_interurbain' | 'dhl_international';

export interface ProductCommerceMeta {
  basePriceFcfa: number;
  unitName: string;
  moq: number;
  b2bMoq: number;
  stockQty: number;
  weightKgPerUnit: number;
  qrCodeHash: string;
  sellerNif?: string;
  sellerRccm?: string;
  tradeAssurance: boolean;
  rating: number;
  reviewsCount: number;
  responseTimeLabel: string;
  tiers: BulkPriceTier[];
  shippingModes: ShippingCarrierId[];
  originCertLabel?: string;
}

export interface MarketplaceCartItem {
  listing: EconomyListing;
  qty: number;
}

export interface MarketplaceOrderRecord {
  id: string;
  trackingCode: string;
  createdAt: string;
  buyerName: string;
  buyerPhone: string;
  destinationCity: string;
  destinationCountry: string;
  carrierId: ShippingCarrierId;
  carrierLabel: string;
  paymentProvider: string;
  subtotalFcfa: number;
  shippingFcfa: number;
  totalFcfa: number;
  totalWeightKg: number;
  isB2BContract: boolean;
  escrowStatus: 'EN_ATTENTE_PSP' | 'ESCROW_ACTIF' | 'EXPEDIE' | 'LIVRE';
  invoiceSha256: string;
  items: Array<{
    listingId: string;
    title: string;
    providerName: string;
    qty: number;
    unitName: string;
    unitPriceFcfa: number;
    lineTotalFcfa: number;
    qrCodeHash: string;
  }>;
}

export interface EconomyListing {
  id: string;
  unitId: string;
  relatedUnitIds?: string[];
  locality: string;
  category: ListingCategory;
  publicationType?: ListingPublicationType;
  title: string;
  providerName: string;
  providerVerified: boolean;
  priceLabel: string;
  unitMetric?: string;
  workflowLabel: string;
  description: string;
  imageUrl?: string;
  commerce?: ProductCommerceMeta;
  provenance: DataProvenance;
}

export interface MarketRequestRecord {
  id: string;
  idempotencyKey: string;
  listingId: string;
  listingTitle: string;
  providerName: string;
  workflowLabel: string;
  requestType: 'devis' | 'reservation' | 'candidature' | 'contact';
  requesterName: string;
  contact: string;
  message: string;
  createdAt: string;
  status: 'ENREGISTRE_HORS_LIGNE' | 'TRANSMIS';
}

export interface CommunityPostRecord {
  id: string;
  unitId: string;
  relatedUnitIds?: string[];
  authorName: string;
  category: 'entraide' | 'diaspora' | 'evenement' | 'competences';
  title: string;
  body: string;
  locality: string;
  createdAt: string;
  provenanceStatus: DataVerificationStatus;
}

export interface TerritorialEventRecord {
  id: string;
  unitId: string;
  relatedUnitIds?: string[];
  title: string;
  category: 'reunion' | 'festival' | 'formation' | 'diaspora' | 'sport' | 'ceremonie';
  dateLabel: string;
  location: string;
  organizer: string;
  summary: string;
  attendeesCount: number;
  provenanceStatus: DataVerificationStatus;
}

export interface TerritorialMediaRecord {
  id: string;
  unitId: string;
  relatedUnitIds?: string[];
  title: string;
  mediaType: 'article' | 'webradio' | 'podcast' | 'webtv' | 'archive';
  editorialSource: 'officiel' | 'journalistique' | 'communautaire';
  authorOrStation: string;
  publishedAt: string;
  durationOrReadTime: string;
  summary: string;
}

export interface TerritorialResourceRecord {
  id: string;
  unitId: string;
  relatedUnitIds?: string[];
  name: string;
  resourceType: 'agriculture' | 'eau' | 'foret' | 'tourisme' | 'energie' | 'competences';
  locality: string;
  description: string;
  availabilityNote: string;
  provenance: DataProvenance;
}

export type FamilyRelationKind =
  | 'ancetre'
  | 'parent'
  | 'conjoint'
  | 'enfant'
  | 'fratrie'
  | 'branche_elargie'
  | 'adoption';

export interface FamilyMemberNode {
  id: string;
  fullName: string;
  traditionalName?: string;
  generation: number; // 1 = Ancêtre fondateur, 2 = Parents, 3 = Génération actuelle, 4 = Enfants
  relationKind: FamilyRelationKind;
  relationLabel: string;
  lineage: 'paternelle' | 'maternelle' | 'alliance';
  parentId?: string;
  birthYear?: string;
  deathYear?: string;
  originUnitId: string;
  originLocality: string;
  isLiving: boolean;
  isMinor?: boolean;
  privacy: 'prive_famille' | 'cercle_elargi';
  biography: string;
  sourceNote: string;
}

export interface TerritorialIndicator {
  id: string;
  unitId: string;
  domain: string;
  label: string;
  value: string;
  provenance: DataProvenance;
}

export interface TerritorialAffiliation {
  id: string;
  unitId: string;
  unitName: string;
  countryIso2: string;
  type: AffiliationType;
  since: string;
}

export interface PaymentIntentRecord {
  id: string;
  idempotencyKey: string;
  projectId: string;
  projectTitle: string;
  amount: number;
  currency: string;
  provider: string;
  status: 'EN_ATTENTE_PSP' | 'CONFIRME_WEBHOOK' | 'ANNULE';
  createdAt: string;
  note: string;
}

export interface CitizenReportRecord {
  id: string;
  idempotencyKey: string;
  unitId: string;
  locality: string;
  category: string;
  isUrgent?: boolean;
  isAnonymous?: boolean;
  trackingCode?: string;
  description: string;
  assetQrCode?: string;
  gpsCoords?: string;
  photoDataUrl?: string;
  sha256Hash?: string;
  createdAt: string;
  syncStatus: 'queued' | 'synced' | 'conflict' | 'failed';
  provenanceStatus: DataVerificationStatus;
}

export interface AuditDecisionRecord {
  id: string;
  entityType: 'civic_reports' | 'projects' | 'economy_listings';
  entityId: string;
  entityTitle: string;
  decision: 'verified' | 'rejected';
  reviewer: string;
  timestamp: string;
}

export interface AuthSession {
  authenticated: boolean;
  mode: 'anonymous' | 'supabase' | 'local_sandbox';
  userId: string | null;
  fullName: string;
  email: string | null;
  role: UserRole;
  verificationBadge: 'non_verifie' | 'identite_verifiee' | 'organisation_verifiee' | 'institution_authentifiee';
  affiliations: TerritorialAffiliation[];
}

export interface SyncQueueItem {
  id: string;
  idempotencyKey: string;
  entity: string;
  action: 'INSERT' | 'UPDATE';
  clientVersion: number;
  payload: Record<string, unknown>;
  createdAt: string;
  status: 'queued' | 'syncing' | 'synced' | 'conflict' | 'failed';
  retryCount: number;
  lastError?: string;
}

export interface TerritorialNeedRecord {
  id: string;
  unitId: string;
  relatedUnitIds?: string[];
  requesterName: string;
  requesterType: 'cooperative' | 'commune' | 'association' | 'entreprise' | 'citoyen';
  category: 'equipement' | 'financement' | 'expertise' | 'partenariat' | 'infrastructure' | 'foncier';
  title: string;
  description: string;
  budgetRange?: string;
  urgency: 'normale' | 'prioritaire' | 'urgente';
  createdAt: string;
  status: 'ouvert' | 'en_mise_en_relation' | 'resolu';
}

export interface TerritorialAlertRecord {
  id: string;
  unitId: string;
  category: 'climat' | 'route' | 'sante' | 'securite' | 'interet_public';
  severity: 'info' | 'vigilance' | 'urgent';
  title: string;
  message: string;
  source: string;
  publishedAt: string;
}
