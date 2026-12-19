export type LangCode = 'fr' | 'en' | 'ee' | 'kbp' | 'bm';

export type UxLevel = 1 | 2 | 3 | 4;

export type LifecycleStatus = 'ACTIVE' | 'PILOT' | 'STAGING' | 'PLANNED';

export type WorkspaceMode = 'citizen_territory' | 'marketplace_pro' | 'admin_governance' | 'gov_ecosystem';

export type RbacRole =
  | 'citizen'
  | 'diaspora'
  | 'village_ambassador'
  | 'canton_chief'
  | 'mayor'
  | 'prefect'
  | 'ngo'
  | 'donor'
  | 'entrepreneur'
  | 'artisan'
  | 'transporter'
  | 'tourist'
  | 'researcher'
  | 'minister'
  | 'deputy'
  | 'mediator'
  | 'auditor'
  | 'super_admin';

export type ModuleKey =
  | 'dashboard'
  | 'admin_center'
  | 'marketplace'
  | 'gov_hub'
  | 'crowdfunding'
  | 'wallet'
  | 'infrastructure'
  | 'sig_reports'
  | 'egov'
  | 'community_finance'
  | 'observatory_ai'
  | 'culture_media'
  | 'directories'
  | 'identity'
  | 'replicator';

export interface TerritorySchema {
  countryCode: string;
  countryName: string;
  flag: string;
  currency: string;
  cellId: string;
  cnpdAuthority: string;
  levels: string[];
  adminSummary: string;
  lifecycleStatus: LifecycleStatus;
  phaseLabel: string;
}

export interface TerritoryNode {
  id: string;
  countryCode: string;
  ltreePath: string;
  subsiteRoute: string;
  parentId: string | null;
  depth: number;
  levelLabel: string;
  name: string;
  chiefTown?: string;
  lifecycleStatus: LifecycleStatus;
  cellId: string;
  population: number;
  budgetFcfa: number;
  scorecard: number;
  projectsCount: number;
  proofsCount: number;
  villagesCount?: number;
  villagesList?: string[];
  lat: number;
  lng: number;
}

export interface SovereignInstance {
  id: string;
  countryCode: string;
  countryName: string;
  flag: string;
  currency: string;
  defaultLang: LangCode;
  capital: string;
  pilotRegion: string;
  hierarchyLabels: string[];
  centerLat: number;
  centerLng: number;
  population: number;
  isolatedDbName: string;
  createdAt: string;
}

export interface TerritorialEntity {
  id: string;
  instanceId: string;
  level: number;
  typeLabel: string;
  name: string;
  parentId: string | null;
  population: number;
  lat: number;
  lng: number;
  scorecard: number;
  budgetFcfa: number;
}

export interface EscrowMilestone {
  id: string;
  title: string;
  amount: number;
  status: 'locked' | 'proof_submitted' | 'released';
  proofHash?: string;
  verifiedCount: number;
}

export interface CrowdfundingProject {
  id: string;
  instanceId: string;
  entityName: string;
  ltreePath?: string;
  title: string;
  category: 'Eau' | 'Énergie' | 'Santé' | 'Éducation' | 'Routes' | 'Agriculture';
  summary: string;
  targetAmount: number;
  raisedAmount: number;
  beneficiaries: number;
  sroiRatio: number;
  lat: number;
  lng: number;
  milestones: EscrowMilestone[];
  equipmallKit?: string;
}

export interface ProofRecord {
  id: string;
  projectId: string;
  projectTitle: string;
  milestoneTitle: string;
  description: string;
  fileName: string;
  sha256: string;
  prevHash: string;
  ecdsaSignature?: string;
  signerDid?: string;
  gpsLat: number;
  gpsLng: number;
  timestampUtc: string;
  submittedBy: string;
  verifications: number;
  validatorNodes?: {
    nenyo: boolean;
    universiteLome: boolean;
    prefectureDanyi: boolean;
  };
}

export type ReportCategory =
  | 'Insalubrité'
  | 'Route'
  | 'Inondation'
  | 'Éclairage'
  | 'Eau/Forage'
  | 'Criminalité'
  | 'Urgence Sécurité';

export interface CivicReport {
  id: string;
  instanceId: string;
  entityName: string;
  category: ReportCategory;
  severity: 'normal' | 'high' | 'critical';
  title: string;
  description: string;
  isAnonymous: boolean;
  e2eeCiphertext?: string;
  reporterLabel: string;
  lat: number;
  lng: number;
  sha256: string;
  status: 'ouvert' | 'en_cours' | 'résolu';
  createdAt: string;
}

export interface IoTAsset {
  id: string;
  instanceId: string;
  type: 'energy' | 'water';
  name: string;
  location: string;
  lat: number;
  lng: number;
  status: 'optimal' | 'maintenance' | 'alert';
  metricLabel: string;
  metricValue: string;
  maintenanceFund: number;
  householdsServed: number;
}

export type PaymentRail =
  | 'Mixx by Yas (Tmoney)'
  | 'Moov Money (Flooz)'
  | 'Orange Money'
  | 'MTN MoMo'
  | 'Wave'
  | 'Airtel Money'
  | 'M-Pesa'
  | 'PAPSS'
  | 'Onafriq'
  | 'Stripe / Carte'
  | 'PayPal'
  | 'Wise';

export interface WalletTransaction {
  id: string;
  instanceId: string;
  type: 'contribution' | 'p2p' | 'microcredit' | 'maintenance_water' | 'paygo_solar' | 'tontine' | 'marketplace';
  rail: PaymentRail;
  label: string;
  grossAmount: number;
  feeAmount: number;
  netAmount: number;
  currency: string;
  receiptSha256: string;
  timestamp: string;
}

export interface LedgerEntry {
  id: string;
  txRef: string;
  accountCode: string;
  side: 'DEBIT' | 'CREDIT';
  amount: number;
  currency: string;
  label: string;
  timestamp: string;
}

export interface MarketplaceProduct {
  id: string;
  instanceId: string;
  ltreePath: string;
  originVillage: string;
  canton: string;
  vendorName: string;
  vendorNif: string;
  vendorRccm: string;
  vendorTier?: 'GOLD_EXPORT' | 'VERIFIED_COOP' | 'STANDARD';
  rating?: number;
  reviewsCount?: number;
  leadTimeDays?: number;
  certifications?: string[];
  title: string;
  category: 'Café & Cacao' | 'Épices & Bio' | 'Miel & Forêt' | 'Artisanat' | 'Agro-Transfo';
  unitLabel: string;
  b2cPrice: number;
  b2bMoq: number;
  b2bUnitPrice: number;
  b2bBulkMoq?: number;
  b2bBulkPrice?: number;
  stockQty: number;
  verified: boolean;
}

export interface CartItem {
  product: MarketplaceProduct;
  quantity: number;
  mode: 'B2C' | 'B2B';
}

export interface RfqQuote {
  id: string;
  sellerName: string;
  sellerNif: string;
  unitPriceFcfa: number;
  totalPriceFcfa: number;
  leadTimeDays: number;
  notes: string;
  accepted: boolean;
}

export interface RfqRequest {
  id: string;
  instanceId: string;
  buyerName: string;
  buyerCountry: string;
  title: string;
  category: string;
  targetQty: string;
  targetBudgetFcfa: number;
  incoterm: string;
  deadline: string;
  status: 'OPEN' | 'QUOTED' | 'AWARDED';
  quotes: RfqQuote[];
}

export interface B2BInvoice {
  id: string;
  invoiceNumber: string;
  sellerName: string;
  sellerNif: string;
  sellerRccm: string;
  buyerName: string;
  buyerNif: string;
  productTitle: string;
  quantity: number;
  unitPrice: number;
  totalHt: number;
  tvaAmount: number;
  totalTtc: number;
  currency: string;
  sha256: string;
  createdAt: string;
}

export interface LogisticsShipment {
  id: string;
  trackingCode: string;
  instanceId: string;
  mode: 'Moto-Cargo Locale' | 'Bus / Minibus Plateaux' | 'DHL Express' | 'FedEx International';
  carrierName: string;
  origin: string;
  destination: string;
  weightKg: number;
  status: 'Collecté' | 'En transit' | 'Douane / Hub' | 'Livré';
  eta: string;
}

export interface KybApplication {
  id: string;
  businessName: string;
  nif: string;
  rccm: string;
  canton: string;
  ltreePath: string;
  requestedTier: 'VERIFIED_COOP' | 'GOLD_EXPORT';
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  submittedAt: string;
}

export interface GovConnector {
  id: string;
  scope: 'Togo National' | 'Afrique de l’Ouest (CEDEAO/UEMOA)' | 'Continental & Bailleurs';
  countryFlag: string;
  institution: string;
  serviceName: string;
  protocol: string;
  officialUrl: string;
  status: 'CONNECTED' | 'SANDBOX' | 'PLANNED';
  description: string;
  sampleEndpoint: string;
}

export interface AdminAuditLog {
  id: string;
  actorName: string;
  actorRole: string;
  scopeLtree: string;
  action: string;
  target: string;
  timestamp: string;
  sha256: string;
}

export interface YieldOracleParcel {
  id: string;
  instanceId: string;
  canton: string;
  village: string;
  crop: string;
  ndvi: number;
  swi: number;
  soilMoisturePct: number;
  acmadWeather: string;
  forecastJ90TonsHa: number;
  optimalPriceFcfaKg: number;
  advice: string;
}

export interface VillageChallenge {
  id: string;
  canton: string;
  commune: string;
  points: number;
  transparencyRate: number;
  resolvedReports: number;
  badge: string;
}

export interface TrustScoreBreakdown {
  genealogyTreePoints: number;
  villageAnchorPoints: number;
  cantonChiefValidationPoints: number;
}

export interface CnpdConsentState {
  analytics: boolean;
  biometrics: boolean;
  diasporaDirectory: boolean;
  retentionDays: number;
  lastUpdated: string;
}

export interface DirectoryEntry {
  id: string;
  instanceId: string;
  group: 'Diaspora' | 'Entreprises' | 'Services Publics' | 'Associations';
  name: string;
  specialty: string;
  location: string;
  contact: string;
  verified: boolean;
}

export interface EgovActRequest {
  id: string;
  instanceId: string;
  actType: 'Acte de Naissance' | 'Certificat de Résidence' | 'Légalisation' | 'Attestation Foncière Coutumière';
  applicantName: string;
  municipality: string;
  status: 'signé_numérique' | 'en_vérification';
  sha256Cert: string;
  ecdsaSignature: string;
  createdAt: string;
}

export interface BudgetProposal {
  id: string;
  instanceId: string;
  title: string;
  sector: string;
  estimatedBudget: number;
  votes: number;
  votedByCurrentUser?: boolean;
}

export interface TontineGroup {
  id: string;
  instanceId: string;
  name: string;
  contributionAmount: number;
  membersCount: number;
  currentCycle: number;
  nextBeneficiary: string;
  potAmount: number;
}

export interface CrowdequityDeal {
  id: string;
  instanceId: string;
  companyName: string;
  sector: string;
  sharePrice: number;
  targetCapital: number;
  raisedCapital: number;
  projectedYield: string;
}

export interface MediaBroadcast {
  id: string;
  instanceId: string;
  kind: 'WebRadio' | 'RadioReporter' | 'Patrimoine';
  title: string;
  author: string;
  langLabel: string;
  summary: string;
  timestamp: string;
}

export interface GenealogyNode {
  id: string;
  instanceId: string;
  clanName: string;
  village: string;
  patriarchOrMatriarch: string;
  generationCount: number;
  verifiedElders: number;
}

export interface CitizenProfile {
  did: string;
  fullName: string;
  email: string;
  role: RbacRole;
  kycLevel: 1 | 2 | 3;
  trustScore: number;
  trustBreakdown?: TrustScoreBreakdown;
  impactPoints: number;
  territoryName: string;
  scopeLtree?: string;
  authenticated: boolean;
  passkeyEnrolled: boolean;
  publicKeyFingerprint: string;
  authProvider: 'local' | 'email' | 'google' | 'apple' | 'passkey';
}

export interface SyncQueueItem {
  id: string;
  entity: string;
  action: string;
  payload: Record<string, unknown>;
  createdAt: string;
  synced: boolean;
}

export type FeatureFlagsMap = Record<ModuleKey, boolean>;
