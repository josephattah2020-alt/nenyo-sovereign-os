// NENYO V6.2 — Modèles métier canoniques (Propriété d'HorizonXpert)

export type DataVerificationStatus =
  | 'official'
  | 'verified'
  | 'pending_verification'
  | 'declared'
  | 'estimated'
  | 'demo';

export type AppSection = 'home' | 'territories' | 'economy' | 'projects' | 'account' | 'governance';

export type UserRole = 'visitor' | 'citizen' | 'organization' | 'collectivite' | 'superviseur' | 'admin_nenyo';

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

export interface AdministrativeUnit {
  id: string;
  countryIso2: string;
  parentId: string | null;
  levelCode: string;
  levelLabel: string;
  name: string;
  slug: string;
  chefLieu?: string;
  population?: number;
  areaKm2?: number;
  lat: number;
  lng: number;
  summary: string;
  cantonsOrSubdivisions?: string[];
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

export interface ProjectProofItem {
  id: string;
  title: string;
  date: string;
  location: string;
  gps: string;
  imageUrl?: string;
  sha256Hash?: string;
  status: DataVerificationStatus;
  note: string;
}

export interface ProjectRecord {
  id: string;
  unitId: string;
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
  provenance: DataProvenance;
}

export type ListingCategory =
  | 'product'
  | 'service'
  | 'job'
  | 'real_estate'
  | 'tourism'
  | 'opportunity';

export interface EconomyListing {
  id: string;
  unitId: string;
  locality: string;
  category: ListingCategory;
  title: string;
  providerName: string;
  providerVerified: boolean;
  priceLabel: string;
  workflowLabel: string;
  description: string;
  imageUrl?: string;
  provenance: DataProvenance;
}

export interface MarketRequestRecord {
  id: string;
  idempotencyKey: string;
  listingId: string;
  listingTitle: string;
  providerName: string;
  workflowLabel: string;
  requesterName: string;
  contact: string;
  message: string;
  createdAt: string;
  status: 'ENREGISTRE_HORS_LIGNE' | 'TRANSMIS';
}

export interface CommunityPostRecord {
  id: string;
  unitId: string;
  authorName: string;
  category: 'entraide' | 'diaspora' | 'evenement' | 'competences';
  title: string;
  body: string;
  locality: string;
  createdAt: string;
  provenanceStatus: DataVerificationStatus;
}

export interface GenealogyEntry {
  id: string;
  fullName: string;
  relation: string;
  originLocality: string;
  note: string;
  createdAt: string;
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
