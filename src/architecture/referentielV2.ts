/**
 * NENYO — Référentiel Maître des Layouts, Templates et Écrans V2.0 (20 décembre 2026)
 * Alignement strict : aucune fonctionnalité n'est déclarée en production sans preuve technique.
 */

export type MaturityLevel =
  | 'CONCEPT'
  | 'SPECIFIED'
  | 'WIREFRAMED'
  | 'DESIGNED'
  | 'PROTOTYPED'
  | 'IN DEVELOPMENT'
  | 'INTEGRATED'
  | 'QA PASSED'
  | 'PILOT'
  | 'PRODUCTION'
  | 'REPLICATED';

export type TrustBadgeKind =
  | 'verifie'
  | 'organisation_verifiee'
  | 'donnee_importee'
  | 'donnee_declaree'
  | 'contribution_communautaire'
  | 'estimation'
  | 'modele'
  | 'demonstration'
  | 'brouillon'
  | 'sponsorise';

export interface DesignTokenSet {
  brandPrimary: string;
  brandSecondary: string;
  accentAction: string;
  semanticPositive: string;
  semanticWarning: string;
  semanticDanger: string;
  semanticInfo: string;
  surfaceDark: string;
  surfaceBase: string;
  surfaceMuted: string;
  textPrimary: string;
  textMuted: string;
}

export const NENYO_DESIGN_TOKENS_V2: DesignTokenSet = {
  brandPrimary: '#5B2D8E',
  brandSecondary: '#8E2DE2',
  accentAction: '#FF6B35',
  semanticPositive: '#00966E',
  semanticWarning: '#D97706',
  semanticDanger: '#DC2626',
  semanticInfo: '#2563EB',
  surfaceDark: '#0D0D2B',
  surfaceBase: '#FFFFFF',
  surfaceMuted: '#F5F2FA',
  textPrimary: '#0D0D2B',
  textMuted: '#46445E',
};

export const RESPONSIVE_BREAKPOINTS_PX = [320, 360, 390, 768, 1024, 1280, 1440, 1920] as const;

export const MANDATORY_UI_STATES = [
  { id: 'default_interaction', label: 'Par défaut / focus / hover / actif / sélectionné' },
  { id: 'loading_skeleton', label: 'Chargement / squelette' },
  { id: 'empty', label: 'État vide actionnable' },
  { id: 'error', label: 'Erreur explicite avec réessai' },
  { id: 'success', label: 'Succès confirmé par le serveur' },
  { id: 'offline_sync', label: 'Hors ligne / synchronisation en attente' },
  { id: 'forbidden', label: 'Accès interdit / non autorisé' },
  { id: 'stale_partial', label: 'Donnée obsolète / partielle' },
  { id: 'pending_review', label: 'En attente de modération / rejeté' },
  { id: 'disabled_module', label: 'Module désactivé par configuration' },
  { id: 'conflict', label: 'Conflit de mise à jour (409)' },
  { id: 'readonly_archived', label: 'Lecture seule / archivé' },
] as const;

export interface TrustBadgeMeta {
  kind: TrustBadgeKind;
  label: string;
  tone: 'positive' | 'info' | 'warning' | 'danger' | 'neutral';
  description: string;
}

export const TRUST_BADGES: Record<TrustBadgeKind, TrustBadgeMeta> = {
  verifie: {
    kind: 'verifie',
    label: 'Officiel vérifié',
    tone: 'positive',
    description: 'Publié et confirmé par une autorité territoriale ou une source officielle.',
  },
  organisation_verifiee: {
    kind: 'organisation_verifiee',
    label: 'Organisation vérifiée',
    tone: 'positive',
    description: 'Identité et pièces justificatives contrôlées par la modération NENYO.',
  },
  donnee_importee: {
    kind: 'donnee_importee',
    label: 'Donnée importée',
    tone: 'info',
    description: 'Issue d’un registre institutionnel externe horodaté.',
  },
  donnee_declaree: {
    kind: 'donnee_declaree',
    label: 'Donnée déclarée',
    tone: 'info',
    description: 'Renseignée directement par un acteur sans validation officielle finale.',
  },
  contribution_communautaire: {
    kind: 'contribution_communautaire',
    label: 'Contribution communautaire',
    tone: 'neutral',
    description: 'Signalement ou enrichissement citoyen en attente de corroboration.',
  },
  estimation: {
    kind: 'estimation',
    label: 'Estimation',
    tone: 'warning',
    description: 'Indicateur calculé ou projeté, non opposable.',
  },
  modele: {
    kind: 'modele',
    label: 'Modèle',
    tone: 'info',
    description: 'Gabarit pré-configuré prêt à être remplacé par des données réelles.',
  },
  demonstration: {
    kind: 'demonstration',
    label: 'Démonstration',
    tone: 'warning',
    description: 'Contenu illustratif pour tester le parcours avant saisie terrain.',
  },
  brouillon: {
    kind: 'brouillon',
    label: 'Brouillon',
    tone: 'neutral',
    description: 'Non publié au public.',
  },
  sponsorise: {
    kind: 'sponsorise',
    label: 'Sponsorisé',
    tone: 'warning',
    description: 'Contenu commercial mis en avant et clairement identifié.',
  },
};

export interface MasterLayoutSpec {
  id: string;
  name: string;
  family: 'public' | 'commerce' | 'workspace' | 'admin' | 'observatory' | 'field';
  wave: 1 | 2 | 3;
  maturity: MaturityLevel;
  componentPath: string;
  purpose: string;
}

export const MASTER_LAYOUTS: MasterLayoutSpec[] = [
  { id: 'LAY-01', name: 'Portail public global', family: 'public', wave: 1, maturity: 'INTEGRATED', componentPath: 'src/components/v6/HomePortalView.tsx', purpose: 'Entrée principale fédérée, recherche globale et accès directs.' },
  { id: 'LAY-02', name: 'Portail territorial', family: 'public', wave: 1, maturity: 'INTEGRATED', componentPath: 'src/components/v6/TerritorialShowcaseCMS.tsx', purpose: 'Vitrine hiérarchique configurable de la région au village.' },
  { id: 'LAY-03', name: 'Catalogue / marketplace', family: 'commerce', wave: 1, maturity: 'INTEGRATED', componentPath: 'src/components/v6/TwelveMarketplacesHub.tsx', purpose: 'Grille de produits, filtres, carrousels promo et verticales.' },
  { id: 'LAY-04', name: 'Fiche détaillée', family: 'commerce', wave: 1, maturity: 'INTEGRATED', componentPath: 'src/apps/markets/products/ProductsWorkspace.tsx', purpose: 'Détail produit/lot/bien, prix par palier, vendeur et confiance.' },
  { id: 'LAY-05', name: 'Profil organisation', family: 'public', wave: 2, maturity: 'PROTOTYPED', componentPath: 'src/components/v6/CommunityAccountView.tsx', purpose: 'Page publique d’une coopérative, entreprise ou association.' },
  { id: 'LAY-06', name: 'Espace personnel', family: 'workspace', wave: 1, maturity: 'INTEGRATED', componentPath: 'src/components/v6/CommunityAccountView.tsx', purpose: 'Compte citoyen/diaspora, commandes, favoris et affiliations.' },
  { id: 'LAY-07', name: 'Espace professionnel', family: 'workspace', wave: 1, maturity: 'INTEGRATED', componentPath: 'src/apps/markets/SellerAiAssistant.tsx', purpose: 'Studio vendeur IA, offres, devis et catalogue producteur.' },
  { id: 'LAY-08', name: 'Espace organisation', family: 'workspace', wave: 2, maturity: 'PROTOTYPED', componentPath: 'src/components/v6/CommunityAccountView.tsx', purpose: 'Pilotage d’équipe, membres, catalogues et projets collectifs.' },
  { id: 'LAY-09', name: 'Espace projet / impact', family: 'workspace', wave: 2, maturity: 'INTEGRATED', componentPath: 'src/components/v6/EconomyAndProjectsView.tsx', purpose: 'Suivi de projets communautaires, jalons et contributions.' },
  { id: 'LAY-10', name: 'Console institutionnelle', family: 'admin', wave: 2, maturity: 'PROTOTYPED', componentPath: 'src/components/v6/GovernanceObservatoryView.tsx', purpose: 'Pilotage ministère, préfecture ou collectivité partenaire.' },
  { id: 'LAY-11', name: 'Console territoriale / CMS', family: 'admin', wave: 1, maturity: 'INTEGRATED', componentPath: 'src/components/v6/TerritorialShowcaseCMS.tsx', purpose: 'Édition des blocs pré-configurés et publication contrôlée.' },
  { id: 'LAY-12', name: 'Super Admin', family: 'admin', wave: 1, maturity: 'INTEGRATED', componentPath: 'src/components/v6/GovernanceObservatoryView.tsx', purpose: 'RBAC/ABAC, flags globaux, modération et audit.' },
  { id: 'LAY-13', name: 'Observatoire / analytics', family: 'observatory', wave: 1, maturity: 'INTEGRATED', componentPath: 'src/components/v6/GovernanceObservatoryView.tsx', purpose: 'Indicateurs vérifiés, sources et référentiel V2.0.' },
  { id: 'LAY-14', name: 'Support et confiance', family: 'admin', wave: 2, maturity: 'SPECIFIED', componentPath: 'src/components/v6/GovernanceObservatoryView.tsx', purpose: 'Signalements, litiges, KYC et journal de décisions.' },
  { id: 'LAY-15', name: 'Opérateur terrain', family: 'field', wave: 2, maturity: 'SPECIFIED', componentPath: 'src/services/offlineSyncEngine.ts', purpose: 'Collecte mobile hors ligne, file d’envoi et résolution de conflits.' },
  { id: 'LAY-16', name: 'Rural simplifié', family: 'field', wave: 1, maturity: 'INTEGRATED', componentPath: 'src/components/v6/TerritorialLevelLayout.tsx', purpose: 'Mode léger pour villages, connexion faible et lecture rapide.' },
  { id: 'LAY-17', name: 'Événementiel', family: 'public', wave: 2, maturity: 'INTEGRATED', componentPath: 'src/apps/markets/events/EventsWorkspace.tsx', purpose: 'Foires, marchés hebdomadaires, programmes et inscriptions.' },
  { id: 'LAY-18', name: 'Centre de collaboration', family: 'workspace', wave: 3, maturity: 'CONCEPT', componentPath: 'src/components/v6/CommunityAccountView.tsx', purpose: 'Messagerie contextualisée, tâches et partage de documents.' },
];

export interface CatalogTemplateEntry {
  code: string;
  name: string;
  layoutId: string;
  wave: 1 | 2 | 3;
  maturity: MaturityLevel;
}

export const TERRITORIAL_TEMPLATES: CatalogTemplateEntry[] = [
  { code: 'TER-001', name: 'Portail Afrique (Continental)', layoutId: 'LAY-01', wave: 1, maturity: 'INTEGRATED' },
  { code: 'TER-002', name: 'Hub Sous-régional (UEMOA/CEDEAO)', layoutId: 'LAY-02', wave: 2, maturity: 'INTEGRATED' },
  { code: 'TER-003', name: 'Portail Pays (Togo)', layoutId: 'LAY-02', wave: 1, maturity: 'INTEGRATED' },
  { code: 'TER-004', name: 'Portail Région (Plateaux)', layoutId: 'LAY-02', wave: 1, maturity: 'INTEGRATED' },
  { code: 'TER-005', name: 'Portail Préfecture (Danyi)', layoutId: 'LAY-02', wave: 1, maturity: 'INTEGRATED' },
  { code: 'TER-006', name: 'District / Métropole (DAGL)', layoutId: 'LAY-02', wave: 1, maturity: 'INTEGRATED' },
  { code: 'TER-007', name: 'Portail Commune urbaine', layoutId: 'LAY-02', wave: 1, maturity: 'INTEGRATED' },
  { code: 'TER-008', name: 'Portail Commune rurale', layoutId: 'LAY-16', wave: 1, maturity: 'INTEGRATED' },
  { code: 'TER-009', name: 'Portail Canton', layoutId: 'LAY-16', wave: 1, maturity: 'INTEGRATED' },
  { code: 'TER-010', name: 'Vitrine Village / Quartier', layoutId: 'LAY-16', wave: 1, maturity: 'INTEGRATED' },
  { code: 'TER-011', name: 'Répertoire des sous-territoires', layoutId: 'LAY-02', wave: 1, maturity: 'INTEGRATED' },
  { code: 'TER-012', name: 'Carte & repères territoriaux', layoutId: 'LAY-02', wave: 2, maturity: 'INTEGRATED' },
  { code: 'TER-013', name: 'Patrimoine & attractivité', layoutId: 'LAY-02', wave: 1, maturity: 'INTEGRATED' },
  { code: 'TER-014', name: 'Actualités & annonces officielles', layoutId: 'LAY-02', wave: 2, maturity: 'PROTOTYPED' },
  { code: 'TER-015', name: 'Services & guichets de proximité', layoutId: 'LAY-02', wave: 2, maturity: 'PROTOTYPED' },
  { code: 'TER-016', name: 'Projets & chantiers locaux', layoutId: 'LAY-09', wave: 2, maturity: 'INTEGRATED' },
  { code: 'TER-017', name: 'Budget & transparence', layoutId: 'LAY-13', wave: 2, maturity: 'PROTOTYPED' },
  { code: 'TER-018', name: 'Consultation & alertes citoyennes', layoutId: 'LAY-14', wave: 2, maturity: 'SPECIFIED' },
  { code: 'TER-019', name: 'Diaspora & jumelages', layoutId: 'LAY-02', wave: 2, maturity: 'PROTOTYPED' },
  { code: 'TER-020', name: 'Tableau de bord local (Admin)', layoutId: 'LAY-11', wave: 1, maturity: 'INTEGRATED' },
];

export const COMMERCE_TEMPLATES: CatalogTemplateEntry[] = [
  { code: 'MK-00', name: 'Hub unifié des marchés NENYO', layoutId: 'LAY-03', wave: 1, maturity: 'INTEGRATED' },
  { code: 'MK-01', name: 'Recherche & filtres multi-verticales', layoutId: 'LAY-03', wave: 1, maturity: 'INTEGRATED' },
  { code: 'MK-02', name: 'Catégorie & sous-catégorie', layoutId: 'LAY-03', wave: 1, maturity: 'INTEGRATED' },
  { code: 'MK-03', name: 'Fiche produit / lot agricole', layoutId: 'LAY-04', wave: 1, maturity: 'INTEGRATED' },
  { code: 'MK-04', name: 'Vitrine boutique / coopérative', layoutId: 'LAY-05', wave: 2, maturity: 'PROTOTYPED' },
  { code: 'MK-05', name: 'Panier & récapitulatif commande', layoutId: 'LAY-04', wave: 2, maturity: 'SPECIFIED' },
  { code: 'MK-06', name: 'Demande de devis / RFQ B2B', layoutId: 'LAY-04', wave: 1, maturity: 'INTEGRATED' },
  { code: 'MK-07', name: 'Flux Achat mandaté (Global Trade)', layoutId: 'LAY-07', wave: 2, maturity: 'SPECIFIED' },
  { code: 'MK-08', name: 'Flux Importateur / revente (Global Trade)', layoutId: 'LAY-07', wave: 2, maturity: 'SPECIFIED' },
  { code: 'MK-09', name: 'Flux Consulting / ingénierie (Global Trade)', layoutId: 'LAY-07', wave: 3, maturity: 'CONCEPT' },
  { code: 'MK-10', name: 'Logistique & suivi d’expédition', layoutId: 'LAY-04', wave: 2, maturity: 'INTEGRATED' },
  { code: 'MK-11', name: 'Contrat de lot & jalons', layoutId: 'LAY-09', wave: 2, maturity: 'INTEGRATED' },
  { code: 'MK-12', name: 'Avis, litiges & médiation', layoutId: 'LAY-14', wave: 2, maturity: 'SPECIFIED' },
  { code: 'MK-13', name: 'Espace vendeur & Assistant IA Alibaba-like', layoutId: 'LAY-07', wave: 1, maturity: 'INTEGRATED' },
  { code: 'MK-14', name: 'Modération & conformité catalogue', layoutId: 'LAY-12', wave: 2, maturity: 'PROTOTYPED' },
];

export interface VerticalSpec {
  id: string;
  name: string;
  wave: 1 | 2 | 3;
  maturity: MaturityLevel;
  workspace?: string;
}

export const VERTICAL_REGISTRY: VerticalSpec[] = [
  { id: 'V01', name: 'NENYO Products (B2B/B2C)', wave: 1, maturity: 'INTEGRATED', workspace: 'src/apps/markets/products/ProductsWorkspace.tsx' },
  { id: 'V02', name: 'NENYO Equipment', wave: 2, maturity: 'INTEGRATED', workspace: 'src/apps/markets/equipment/EquipmentWorkspace.tsx' },
  { id: 'V03', name: 'NENYO Agri (Récoltes & Terroir)', wave: 1, maturity: 'INTEGRATED', workspace: 'src/apps/markets/agri/AgriWorkspace.tsx' },
  { id: 'V04', name: 'NENYO Services', wave: 2, maturity: 'INTEGRATED', workspace: 'src/apps/markets/services/ServicesWorkspace.tsx' },
  { id: 'V05', name: 'NENYO Logistics', wave: 2, maturity: 'INTEGRATED', workspace: 'src/apps/markets/logistics/LogisticsWorkspace.tsx' },
  { id: 'V06', name: 'NENYO Real Estate', wave: 2, maturity: 'INTEGRATED', workspace: 'src/apps/markets/realestate/RealEstateWorkspace.tsx' },
  { id: 'V07', name: 'NENYO Careers', wave: 2, maturity: 'INTEGRATED', workspace: 'src/apps/markets/careers/CareersWorkspace.tsx' },
  { id: 'V08', name: 'NENYO Tourism', wave: 2, maturity: 'INTEGRATED', workspace: 'src/apps/markets/tourism/TourismWorkspace.tsx' },
  { id: 'V09', name: 'NENYO Opportunities', wave: 2, maturity: 'INTEGRATED', workspace: 'src/apps/markets/opportunities/OpportunitiesWorkspace.tsx' },
  { id: 'V10', name: 'NENYO Learning', wave: 2, maturity: 'INTEGRATED', workspace: 'src/apps/markets/learning/LearningWorkspace.tsx' },
  { id: 'V11', name: 'NENYO Rent', wave: 2, maturity: 'INTEGRATED', workspace: 'src/apps/markets/rent/RentWorkspace.tsx' },
  { id: 'V12', name: 'NENYO Events', wave: 2, maturity: 'INTEGRATED', workspace: 'src/apps/markets/events/EventsWorkspace.tsx' },
  { id: 'V13', name: 'NENYO Global Trade (3 flux)', wave: 3, maturity: 'SPECIFIED' },
  { id: 'V14', name: 'NENYO Artisans & Métiers', wave: 3, maturity: 'CONCEPT' },
  { id: 'V15', name: 'NENYO Health & Bien-être', wave: 3, maturity: 'CONCEPT' },
  { id: 'V16', name: 'NENYO Energy & Solaire', wave: 3, maturity: 'CONCEPT' },
  { id: 'V17', name: 'NENYO Culture & Créateurs', wave: 3, maturity: 'CONCEPT' },
  { id: 'V18', name: 'NENYO Impact & Coopération', wave: 3, maturity: 'CONCEPT' },
  { id: 'V19', name: 'NENYO Public Procurement', wave: 3, maturity: 'CONCEPT' },
  { id: 'V20', name: 'NENYO Diaspora Trade Desk', wave: 3, maturity: 'CONCEPT' },
  { id: 'V21', name: 'NENYO Data & Observatory Exchange', wave: 3, maturity: 'CONCEPT' },
  { id: 'V22', name: 'NENYO Sovereign API & Partners', wave: 3, maturity: 'CONCEPT' },
];

export type PortalTier = 'macro' | 'hub' | 'local';

export function resolveLayoutForUnit(levelCode: string): {
  tier: PortalTier;
  layoutId: 'LAY-01' | 'LAY-02' | 'LAY-16';
  templateCode: string;
  label: string;
} {
  const code = (levelCode || '').toLowerCase();
  if (code === 'continent' || code === 'subregion') {
    return {
      tier: 'macro',
      layoutId: 'LAY-01',
      templateCode: code === 'continent' ? 'TER-001' : 'TER-002',
      label: 'Portail Institutionnel & Observatoire',
    };
  }
  if (code === 'country') {
    return {
      tier: 'macro',
      layoutId: 'LAY-02',
      templateCode: 'TER-003',
      label: 'Portail Pays & Observatoire',
    };
  }
  if (code === 'region' || code === 'prefecture' || code === 'district' || code === 'metropolitan') {
    const templateCode =
      code === 'region' ? 'TER-004' : code === 'prefecture' ? 'TER-005' : 'TER-006';
    return {
      tier: 'hub',
      layoutId: 'LAY-02',
      templateCode,
      label: 'Hub Économique & Territorial',
    };
  }
  const templateCode =
    code === 'commune' ? 'TER-007' : code === 'canton' ? 'TER-009' : 'TER-010';
  return {
    tier: 'local',
    layoutId: 'LAY-16',
    templateCode,
    label: 'Vitrine Communautaire & Locale',
  };
}
