export type LangCode = 'fr' | 'en' | 'ee' | 'kbp' | 'bm';

export type UxLevel = 1 | 2 | 3 | 4;

export type RbacRole =
  | 'citizen'
  | 'diaspora'
  | 'mayor'
  | 'prefect'
  | 'canton_chief'
  | 'ngo'
  | 'donor'
  | 'entrepreneur'
  | 'artisan'
  | 'minister'
  | 'deputy'
  | 'mediator'
  | 'auditor'
  | 'super_admin';

export type ModuleKey =
  | 'dashboard'
  | 'crowdfunding'
  | 'wallet'
  | 'sig_reports'
  | 'egov'
  | 'community_finance'
  | 'observatory_ai'
  | 'culture_media'
  | 'directories'
  | 'identity'
  | 'replicator';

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

export interface WalletTransaction {
  id: string;
  instanceId: string;
  type: 'contribution' | 'p2p' | 'microcredit' | 'maintenance_water' | 'paygo_solar' | 'tontine';
  rail: 'Tmoney / Mixx' | 'Flooz / Moov' | 'Orange Money' | 'MTN MoMo' | 'Wave' | 'Stripe / Carte' | 'PayPal';
  label: string;
  grossAmount: number;
  feeAmount: number;
  netAmount: number;
  currency: string;
  receiptSha256: string;
  timestamp: string;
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
  impactPoints: number;
  territoryName: string;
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
