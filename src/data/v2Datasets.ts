import {
  BudgetProposal,
  CrowdequityDeal,
  EgovActRequest,
  FeatureFlagsMap,
  GenealogyNode,
  MediaBroadcast,
  TontineGroup,
} from '../types/nenyo';

export const DEFAULT_FEATURE_FLAGS_V2: FeatureFlagsMap = {
  dashboard: true,
  admin_center: true,
  gov_hub: true,
  crowdfunding: true,
  wallet: true,
  marketplace: true,
  infrastructure: true,
  sig_reports: true,
  egov: true,
  community_finance: true,
  observatory_ai: true,
  culture_media: true,
  directories: true,
  identity: true,
  replicator: true,
};

export const INITIAL_EGOV_ACTS: EgovActRequest[] = [
  {
    id: 'act-001',
    instanceId: 'inst-tg-danyi',
    actType: 'Certificat de Résidence',
    applicantName: 'Koffi Mawuli Mensah',
    municipality: 'Commune Danyi 1 (Danyi-Apéyémé)',
    status: 'signé_numérique',
    sha256Cert: '7f8e9d0c1b2a39485766554433221100ffeeddccbbaa99887766554433221100',
    ecdsaSignature: '3045022100a1b2c3d4e5f60718293a4b5c6d7e8f90123456789abcdef0123456',
    createdAt: '2026-05-18 10:15',
  },
];

export const INITIAL_BUDGET_PROPOSALS: BudgetProposal[] = [
  { id: 'bp-1', instanceId: 'inst-tg-danyi', title: 'Extension éclairage solaire lycée & marché d’Apéyémé (Atigba)', sector: 'Énergie', estimatedBudget: 14000000, votes: 184 },
  { id: 'bp-2', instanceId: 'inst-tg-danyi', title: 'Centre de séchage solaire gingembre & café à Danyi-Wétropé (Elavagnon)', sector: 'Agriculture', estimatedBudget: 9500000, votes: 162 },
  { id: 'bp-3', instanceId: 'inst-tg-danyi', title: 'Salle numérique rurale & formation jeunes (Cantons de Yikpa & Kakpa)', sector: 'Éducation', estimatedBudget: 11200000, votes: 219 },
  { id: 'bp-4', instanceId: 'inst-ml-bamako', title: 'Drainage pluvial prioritaire Hamdallaye ACI 2000', sector: 'Routes', estimatedBudget: 32000000, votes: 310 },
];

export const INITIAL_TONTINES: TontineGroup[] = [
  { id: 'ton-1', instanceId: 'inst-tg-danyi', name: 'Tontine Femmes Transformatrices Danyi-Wétropé (Danyi 2)', contributionAmount: 10000, membersCount: 24, currentCycle: 7, nextBeneficiary: 'Mme Akouvi D. (Trust 88)', potAmount: 240000 },
  { id: 'ton-2', instanceId: 'inst-tg-danyi', name: 'Caisse Mutuelle Producteurs Café-Cacao Atigba & Kakpa', contributionAmount: 25000, membersCount: 18, currentCycle: 4, nextBeneficiary: 'M. Yao K. (Trust 92)', potAmount: 450000 },
  { id: 'ton-3', instanceId: 'inst-ml-bamako', name: 'Tontine Solidaire Commerçantes Sikasso', contributionAmount: 15000, membersCount: 30, currentCycle: 9, nextBeneficiary: 'Mme Aminata S. (KYC N2)', potAmount: 450000 },
];

export const INITIAL_CROWDEQUITY: CrowdequityDeal[] = [
  { id: 'eq-1', instanceId: 'inst-tg-danyi', companyName: 'Torréfaction Coopérative Café de Danyi SA (Dzogbégan)', sector: 'Agro-industrie', sharePrice: 50000, targetCapital: 35000000, raisedCapital: 24500000, projectedYield: '11–14 % / an' },
  { id: 'eq-2', instanceId: 'inst-tg-danyi', companyName: 'Atelier Solaire & Maintenance Pompes Danyi (Apéyémé)', sector: 'Énergie Verte', sharePrice: 25000, targetCapital: 18000000, raisedCapital: 12750000, projectedYield: '9–12 % / an' },
  { id: 'eq-3', instanceId: 'inst-ml-bamako', companyName: 'Mini-Rizerie Solaire Coopérative de Sikasso', sector: 'Agro-industrie', sharePrice: 50000, targetCapital: 45000000, raisedCapital: 29000000, projectedYield: '12–15 % / an' },
];

export const INITIAL_MEDIA: MediaBroadcast[] = [
  { id: 'med-1', instanceId: 'inst-tg-danyi', kind: 'WebRadio', title: 'Journal Communautaire de Danyi — Point Pluies & Récoltes', author: 'Radio Plateaux FM / NENYO', langLabel: 'Français & Éwé', summary: 'Bilan hebdomadaire du forage d’Apéyémé (Danyi 1) et du séchoir de Wétropé (Danyi 2).', timestamp: 'Aujourd’hui 07:30' },
  { id: 'med-2', instanceId: 'inst-tg-danyi', kind: 'Patrimoine', title: 'Histoire des plateaux de Danyi & proverbes Éwé sur l’entraide', author: 'Conseil des Chefs de Canton de Danyi', langLabel: 'Éwé (Eʋegbe)', summary: '« Asi ɖeka meléa to o » — Une seule main ne peut entourer un baobab : fondement de la gouvernance partagée.', timestamp: 'Archive certifiée' },
  { id: 'med-3', instanceId: 'inst-ml-bamako', kind: 'RadioReporter', title: 'Flash Citoyen Sikasso : Inauguration chaîne de froid CSCOM', author: 'Correspondant NENYO Mali', langLabel: 'Français & Bambara', summary: 'Reportage terrain sur l’autonomie solaire 24/7 de la maternité rurale.', timestamp: 'Hier 18:10' },
];

export const INITIAL_GENEALOGY: GenealogyNode[] = [
  { id: 'gen-1', instanceId: 'inst-tg-danyi', clanName: 'Lignée Fondatrice d’Atigba & Apéyémé', village: 'Danyi-Apéyémé (Danyi 1)', patriarchOrMatriarch: 'Anciens du Plateau (Archive 1890–2026)', generationCount: 6, verifiedElders: 11 },
  { id: 'gen-2', instanceId: 'inst-tg-danyi', clanName: 'Familles Alliées d’Elavagnon & Danyi-Wétropé', village: 'Danyi-Wétropé (Danyi 2)', patriarchOrMatriarch: 'Conseil Coutumier Unifié', generationCount: 5, verifiedElders: 9 },
  { id: 'gen-3', instanceId: 'inst-ml-bamako', clanName: 'Lignée Historique Kénédougou', village: 'Sikasso', patriarchOrMatriarch: 'Mémoire Orale Certifiée', generationCount: 7, verifiedElders: 14 },
];
