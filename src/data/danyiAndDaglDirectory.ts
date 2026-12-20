import { AdministrativeUnit } from '../types/nenyo';

export interface MarketplaceVerticalSpec {
  id:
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
  code: string;
  label: string;
  tagline: string;
  icon: string;
  accent: string;
  workflowLabel: string;
  danyiAnchor: string;
  sampleCategories: string[];
}

export interface PlatformModuleSpec {
  id: string;
  number: number;
  name: string;
  category: 'gouvernance' | 'economie' | 'citoyen' | 'media' | 'technique' | 'fintech';
  defaultEnabled: boolean;
  regulatedFintech?: boolean;
  description: string;
}

export interface GovernanceRoleSpec {
  id: string;
  number: number;
  title: string;
  group: 'territorial' | 'operationnel' | 'specialise';
  scope: string;
  keyPowers: string[];
}

export const OFFICIAL_12_MARKETPLACES: MarketplaceVerticalSpec[] = [
  {
    id: 'agri',
    code: 'NENYO AGRI',
    label: 'Agriculture & Filières',
    tagline: 'Café de montagne, cacao, miel, manioc, maïs, coopératives & traçabilité lot par lot',
    icon: '🌾',
    accent: '#15803D',
    workflowLabel: 'Contrats de récolte & lots coopératifs',
    danyiAnchor: 'Coopératives de Dzogbégan, Kakpa, Elavagnon & Ahlon',
    sampleCategories: ['Café Arabica/Robusta', 'Cacao fermenté', 'Miel de montagne', 'Gari & Manioc', 'Intrants & Semences'],
  },
  {
    id: 'equipment',
    code: 'NENYO EQUIPMENT',
    label: 'Équipements & Machines',
    tagline: 'Matériel agricole, solaire, BTP, pompes de forage & outillage professionnel',
    icon: '🚜',
    accent: '#B45309',
    workflowLabel: 'Devis technique, garantie & livraison lourde',
    danyiAnchor: 'Pompes solaires, décortiqueuses & outillage BTP Danyi / Lomé',
    sampleCategories: ['Kits solaires', 'Pompes & Forages', 'Transformation agricole', 'Outillage BTP'],
  },
  {
    id: 'products',
    code: 'NENYO PRODUCTS',
    label: 'Commerce B2C & B2B',
    tagline: 'Boutiques locales & export diaspora (MOQ, paliers de gros, Proforma NIF/RCCM, QR)',
    icon: '🛍️',
    accent: '#1D4ED8',
    workflowLabel: 'Moteur Alibaba B2B/B2C + Panier & Escrow PSP',
    danyiAnchor: 'Artisanat, agro-transformés & boutiques Danyi-Apéyémé / Grand Lomé',
    sampleCategories: ['Produits du terroir', 'Artisanat & Textile', 'Cosmétiques naturels', 'Export Diaspora'],
  },
  {
    id: 'services',
    code: 'NENYO SERVICES',
    label: 'Services & Artisans',
    tagline: 'Maçons, électriciens solaires, géomètres, notaires, développeurs & prestataires vérifiés',
    icon: '🛠️',
    accent: '#0F766E',
    workflowLabel: 'Demande de devis, jalons & évaluation vérifiée',
    danyiAnchor: 'Artisans certifiés de Danyi 1, Danyi 2, Kpalimé & Lomé',
    sampleCategories: ['BTP & Forage', 'Énergie solaire', 'Conseil juridique & comptable', 'Maintenance & Numérique'],
  },
  {
    id: 'real_estate',
    code: 'NENYO REAL ESTATE',
    label: 'Foncier & Immobilier',
    tagline: 'Terrains sécurisés, parcelles agricoles, habitations & locaux commerciaux avec vérification',
    icon: '🏡',
    accent: '#7C2D12',
    workflowLabel: 'Vérification titre/chefferie, visite & dossier notarié',
    danyiAnchor: 'Parcelles agricoles Danyi, résidences Apéyémé & immobilier Grand Lomé',
    sampleCategories: ['Terrains agricoles', 'Parcelles titrées', 'Maisons & Villas', 'Entrepôts & Boutiques'],
  },
  {
    id: 'rent',
    code: 'NENYO RENT',
    label: 'Location Courte & Longue',
    tagline: 'Engins, véhicules 4x4 plateau, salles communautaires, hébergements & matériels',
    icon: '🔑',
    accent: '#0369A1',
    workflowLabel: 'Calendrier de disponibilité, caution PSP & état des lieux',
    danyiAnchor: '4x4 accès plateau, salles de fête, matériel événementiel & engins',
    sampleCategories: ['Véhicules & 4x4', 'Engins agricoles', 'Salles & Espaces', 'Matériel événementiel'],
  },
  {
    id: 'careers',
    code: 'NENYO CAREERS',
    label: 'Emplois, Stages & Talents',
    tagline: 'Offres locales, missions diaspora, apprentissage jeunes & CVthèque territoriale',
    icon: '💼',
    accent: '#4338CA',
    workflowLabel: 'Candidature directe, matching compétences & suivi',
    danyiAnchor: 'Jeunes diplômés, ambassadeurs numériques & techniciens Danyi / Togo',
    sampleCategories: ['Emplois locaux', 'Missions ONG & Projets', 'Stages & Apprentissage', 'Expertise Diaspora'],
  },
  {
    id: 'tourism',
    code: 'NENYO TOURISM',
    label: 'Écotourisme & Circuits',
    tagline: 'Monastère de Dzogbégan, cascades, randonnées plateau de Danyi, auberges & guides locaux',
    icon: '🏔️',
    accent: '#047857',
    workflowLabel: 'Réservation circuit, guide certifié & pass territorial',
    danyiAnchor: 'Plateau de Danyi (400–800 m), Abbaye de Dzogbégan, cascades & forêts',
    sampleCategories: ['Randonnées & Cascades', 'Patrimoine & Monastères', 'Écolodges & Auberges', 'Guides locaux'],
  },
  {
    id: 'learning',
    code: 'NENYO LEARNING',
    label: 'Formations & Langues',
    tagline: 'Cours Ewé / Kabyè / Igo, agroécologie, gestion de coopérative, numérique & certifications',
    icon: '🎓',
    accent: '#6D28D9',
    workflowLabel: 'Parcours modulaires, attestations QR & mentorat diaspora',
    danyiAnchor: 'Langues locales (Ewé, Ahlon/Igo, Kabyè), agriculture durable & gestion',
    sampleCategories: ['Langues nationales', 'Agroécologie & Café', 'Entrepreneuriat', 'Outils numériques'],
  },
  {
    id: 'opportunities',
    code: 'NENYO OPPORTUNITIES',
    label: 'Appels d’Offres & Investissement',
    tagline: 'Marchés communaux, subventions ONG, projets bancables & co-investissements diaspora',
    icon: '📈',
    accent: '#BE123C',
    workflowLabel: 'Data room projet, soumission structurée & suivi jalons',
    danyiAnchor: 'Marchés Danyi 1 & Danyi 2, projets DAGL & appels bailleurs',
    sampleCategories: ['Marchés publics locaux', 'Appels à projets ONG', 'Co-investissement PME', 'Partenariats PPP'],
  },
  {
    id: 'logistics',
    code: 'NENYO LOGISTICS',
    label: 'Transport & Livraison',
    tagline: 'Moto-coursiers de village, navettes Danyi–Kpalimé–Lomé & fret diaspora DHL/FedEx',
    icon: '🚚',
    accent: '#C2410C',
    workflowLabel: 'Tableau de bord transporteur, assignation & suivi NENYO-TRK',
    danyiAnchor: 'Corridor Danyi-Apéyémé ↔ Adéta ↔ Kpalimé ↔ Lomé ↔ Europe/USA',
    sampleCategories: ['Moto-coursiers locaux', 'Fret interurbain', 'Groupage agricole', 'Export express Diaspora'],
  },
  {
    id: 'events',
    code: 'NENYO EVENTS',
    label: 'Événements & Billetterie',
    tagline: 'Fête traditionnelle Dzogadze Zan, forums diaspora, foires agricoles & rencontres locales',
    icon: '🎟️',
    accent: '#9333EA',
    workflowLabel: 'Billetterie QR, inscriptions, programme & live WebTV',
    danyiAnchor: 'Dzogadze Zan, journées culturelles cantonales & forums DAGL',
    sampleCategories: ['Fêtes traditionnelles', 'Foires agricoles', 'Forums Diaspora', 'Conférences & Culture'],
  },
];

export const OFFICIAL_22_MODULES: PlatformModuleSpec[] = [
  { id: 'm01_users', number: 1, name: 'Gestion Utilisateurs & 4 Langues (FR/EN/Ewé/Kabyè)', category: 'technique', defaultEnabled: true, description: 'Inscription OTP mobile / email, profils multi-affiliations et interface multilingue.' },
  { id: 'm02_kyc', number: 2, name: 'KYC Niveaux 1–3 & Score de Confiance', category: 'gouvernance', defaultEnabled: true, description: 'Vérification téléphone, pièce d’identité, selfie et score dynamique basé sur l’activité.' },
  { id: 'm03_territory', number: 3, name: 'Moteur Territorial & Sous-Sites Autonomes', category: 'gouvernance', defaultEnabled: true, description: 'Hiérarchie configurable sans codage en dur (Continent → Village/Quartier + DAGL).' },
  { id: 'm04_crowdfunding', number: 4, name: 'Crowdfunding Transparent & Preuves SHA-256', category: 'economie', defaultEnabled: true, description: 'Campagnes locales, objectifs, reçus publics obligatoires et empreintes immuables.' },
  { id: 'm05_payments', number: 5, name: 'Paiements Mobile Money & Diaspora (PSP)', category: 'fintech', defaultEnabled: true, description: 'Mixx by Yas, Moov Money, MTN MoMo, Wave, Stripe, PayPal, Wise, Onafriq via webhooks HMAC.' },
  { id: 'm06_escrow', number: 6, name: 'Escrow & Grand Livre Double-Entrée SHA-256', category: 'fintech', defaultEnabled: true, description: 'Traçabilité comptable immuable des intentions et décaissements validés par preuves.' },
  { id: 'm07_marketplace', number: 7, name: '12 Marketplaces Spécialisées B2C/B2B', category: 'economie', defaultEnabled: true, description: 'Catalogue multi-filières, MOQ, paliers de gros, RFQ, contrats digitaux et factures QR.' },
  { id: 'm08_governance', number: 8, name: 'Gouvernance & Validation Multi-Niveaux', category: 'gouvernance', defaultEnabled: true, description: 'Workflow Village → Canton → Commune → Préfecture avec journal d’audit.' },
  { id: 'm09_directory', number: 9, name: 'Annuaires (Diaspora, Entreprises, Services, ONG)', category: 'citoyen', defaultEnabled: true, description: 'Recherche par compétence, métier, localité et carte mondiale de la diaspora.' },
  { id: 'm10_genealogy', number: 10, name: 'Généalogie Familiale Collaborative', category: 'citoyen', defaultEnabled: true, description: 'Arbres familiaux reliés aux villages, validation locale par les anciens et export PDF.' },
  { id: 'm11_media', number: 11, name: 'Médias, WebRadio, WebTV & RadioReporter', category: 'media', defaultEnabled: true, description: 'Flux radio/vidéo, podcasts et dépêches terrain envoyées par les ambassadeurs.' },
  { id: 'm12_notifications', number: 12, name: 'Notifications Multicanal (SMS, WhatsApp, Push, Email)', category: 'technique', defaultEnabled: true, description: 'Alertes communautaires, suivis de commande et notifications de validation.' },
  { id: 'm13_observatory', number: 13, name: 'Observatoire d’Impact (SROI & ODD)', category: 'gouvernance', defaultEnabled: true, description: 'Tableaux de bord analytiques par niveau territorial avec exports PDF/CSV.' },
  { id: 'm14_offline_ussd', number: 14, name: 'Mode Hors-Ligne (PWA) & Accès USSD / SMS', category: 'technique', defaultEnabled: true, description: 'File de synchronisation hors-ligne et menus USSD pour zones sans internet.' },
  { id: 'm15_ai', number: 15, name: 'Copilote IA Territorial & Anti-Fraude', category: 'technique', defaultEnabled: true, description: 'Rédaction de campagnes/fiches, traduction multilingue et détection d’anomalies.' },
  { id: 'm16_gamification', number: 16, name: 'Gamification & Défis Inter-Villages', category: 'citoyen', defaultEnabled: true, description: 'Points civiques, badges contributeurs/ambassadeurs et classements transparents.' },
  { id: 'm17_logistics', number: 17, name: 'Logistique & Tableau de Bord Transporteur', category: 'economie', defaultEnabled: true, description: 'Assignation moto/interurbain/export international et suivi de colis.' },
  { id: 'm18_api', number: 18, name: 'API REST Ouverte & Intégrations Tierces', category: 'technique', defaultEnabled: true, description: 'Passerelle OpenAPI 3.1 et connecteurs KYC, paiements, SIG et messagerie.' },
  { id: 'm19_egov', number: 19, name: 'E-Gouvernement & Guichet Citoyen', category: 'citoyen', defaultEnabled: true, description: 'Demandes d’actes, rendez-vous mairie, signalements géolocalisés et budget participatif.' },
  { id: 'm20_whitelabel', number: 20, name: 'Réplication Multi-Pays & White-Label', category: 'gouvernance', defaultEnabled: true, description: 'Déploiement fédéré sur tout territoire africain avec charte et règles propres.' },
  { id: 'm21_investor', number: 21, name: 'Portail Investisseurs & Bailleurs (NENYO INVEST)', category: 'economie', defaultEnabled: true, description: 'Pipeline de projets vérifiés, suivi ROI/impact ODD et data room.' },
  { id: 'm22_design_fintech', number: 22, name: 'Studio Design Sous-Site + Fintech Régulée (BCEAO)', category: 'fintech', defaultEnabled: false, regulatedFintech: true, description: 'Personnalisation visuelle active ; Wallet dépositaire / Tontine / Microcrédit / Crowdequity verrouillés jusqu’à contrat partenaire agréé BCEAO/UEMOA.' },
];

export const OFFICIAL_13_ROLES: GovernanceRoleSpec[] = [
  { id: 'super_admin', number: 1, title: 'Super Admin HorizonXpert', group: 'territorial', scope: 'Écosystème panafricain', keyPowers: ['Configuration globale', 'Gestion licences & pays', 'Audit sécurité & PSP'] },
  { id: 'prefecture_admin', number: 2, title: 'Prefecture Admin (Préfet / Cabinet)', group: 'territorial', scope: 'Préfecture (ex. Danyi)', keyPowers: ['Supervision communes', 'Validation campagnes majeures', 'Observatoire préfectoral'] },
  { id: 'commune_admin', number: 3, title: 'Commune Admin (Maire / Secrétariat)', group: 'territorial', scope: 'Commune (ex. Danyi 1, Danyi 2, Golfe 1–7)', keyPowers: ['Gestion cantons', 'Guichet E-Gov & actes', 'Budget participatif & marchés'] },
  { id: 'canton_admin', number: 4, title: 'Canton Admin (Chef de Canton)', group: 'territorial', scope: 'Canton (6 cantons Danyi)', keyPowers: ['Supervision villages', 'Registre patrimoine cantonal', 'Coordination ambassadeurs'] },
  { id: 'village_ambassador', number: 5, title: 'Village Ambassador (Ambassadeur local)', group: 'territorial', scope: 'Village / Quartier (55 villages Danyi)', keyPowers: ['Gestion sous-site village', 'Publication preuves SHA-256', 'RadioReporter & généalogie'] },
  { id: 'citizen', number: 6, title: 'Citoyen Local', group: 'operationnel', scope: 'Territoire de résidence', keyPowers: ['Contributions & achats', 'Demandes d’actes & signalements', 'Participation civique'] },
  { id: 'diaspora', number: 7, title: 'Membre de la Diaspora', group: 'operationnel', scope: 'International → Village d’origine', keyPowers: ['Dons & co-investissements', 'Généalogie & annuaire', 'Achats terroir livrés'] },
  { id: 'vendor', number: 8, title: 'Vendeur / Producteur', group: 'operationnel', scope: '12 Marketplaces', keyPowers: ['Fiches B2C/B2B & MOQ', 'Réponses RFQ & contrats', 'Suivi commandes & factures'] },
  { id: 'organisation', number: 9, title: 'Organisation (ONG / Coopérative / Entreprise)', group: 'operationnel', scope: 'Multi-utilisateurs', keyPowers: ['Gestion équipe interne', 'Portage de campagnes', 'Ventes & rapports d’impact'] },
  { id: 'auditor', number: 10, title: 'Auditeur / Validateur Indépendant', group: 'specialise', scope: 'Transversal', keyPowers: ['Contrôle preuves terrain', 'Certification conformité', 'Alertes anti-fraude'] },
  { id: 'tourist', number: 11, title: 'Touriste / Visiteur', group: 'specialise', scope: 'Accès public', keyPowers: ['Exploration territoires', 'Réservation circuits', 'Achats sans friction'] },
  { id: 'transporter', number: 12, title: 'Transporteur / Partenaire Logistique', group: 'specialise', scope: 'NENYO LOGISTICS', keyPowers: ['Acceptation courses/colis', 'Mise à jour statuts TRK', 'Preuve de livraison'] },
  { id: 'investor', number: 13, title: 'Investisseur / Bailleur Institutionnel', group: 'specialise', scope: 'NENYO INVEST', keyPowers: ['Tableau de bord portefeuille', 'Suivi SROI / ODD', 'Accès data room projets'] },
];

// ============================================================================
// PRÉFECTURE DE DANYI — RÉPERTOIRE OFFICIEL COMPLET
// 2 Villes distinctes + 46 villages complémentaires (s'ajoutant aux 9 pilotes
// existants = 55 villages officiels répartis sur les 6 cantons de Danyi 1 & 2)
// Source : Découpage Territorial Officiel du Togo / CENI 2024 / RGPH-5 INSEED
// ============================================================================

interface RawVillageSeed {
  id: string;
  cantonId: string;
  cantonSlug: string;
  cantonLabel: string;
  communeLabel: string;
  name: string;
  lat: number;
  lng: number;
  note?: string;
}

const slugifyLocal = (value: string): string =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const buildDanyiVillageUnit = (seed: RawVillageSeed): AdministrativeUnit => ({
  id: seed.id,
  countryIso2: 'TG',
  parentId: seed.cantonId,
  levelCode: 'village',
  levelLabel: 'Village',
  isTraditional: true,
  name: seed.name,
  slug: `tg/danyi/${seed.cantonSlug}/${slugifyLocal(seed.name)}`,
  lat: seed.lat,
  lng: seed.lng,
  summary:
    seed.note ??
    `Village officiel du ${seed.cantonLabel} (${seed.communeLabel}, Préfecture de Danyi). Sous-site autonome connecté à la gouvernance cantonale, aux cagnottes transparentes, à la généalogie familiale et aux 12 marketplaces NENYO.`,
  governanceBody: `Chefferie traditionnelle, CVD & Ambassadeur numérique de ${seed.name}`,
  keySectors: ['Agriculture vivrière & de rente', 'Café / Cacao / Miel', 'Artisanat & Entraide diaspora'],
  portalConfig: {
    accentColor: '#15803D',
    emblemLabel: `VILLAGE · ${seed.cantonLabel.toUpperCase()}`,
    motto: `${seed.name} : connecté à sa diaspora et au plateau de Danyi`,
    bannerUrl: '/images/danyi-village.jpg',
    languagesSpoken: seed.cantonId === 'tg-danyi-2-ahlon' ? ['Igo (Ahlon)', 'Ewé', 'Français'] : ['Ewé', 'Français'],
  },
  provenance: {
    status: 'official',
    source: 'Découpage Territorial Officiel du Togo / Répertoire CENI 2024 (Préfecture de Danyi)',
    updatedAt: '2026-04-01',
  },
});

// 2 Villes / Pôles urbains distincts des Communes (séparation stricte Ville ≠ Commune)
export const DANYI_CITIES_UNITS: AdministrativeUnit[] = [
  {
    id: 'tg-danyi-ville-apeyeme',
    countryIso2: 'TG',
    parentId: 'tg-danyi-1',
    levelCode: 'city',
    levelLabel: 'Ville (Chef-lieu)',
    name: 'Ville de Danyi-Apéyémé',
    slug: 'tg/danyi/danyi-1/ville-danyi-apeyeme',
    chefLieu: 'Centre urbain de Danyi-Apéyémé',
    lat: 7.1816,
    lng: 0.7064,
    summary:
      'Chef-lieu urbain de la Préfecture de Danyi et de la Commune de Danyi 1 (distinct de la commune rurale). Pôle administratif, marché hebdomadaire du vendredi, services de santé, lycées, commerces et porte d’entrée touristique du plateau.',
    governanceBody: 'Administration urbaine & services de proximité de la Ville de Danyi-Apéyémé',
    keySectors: ['Commerce & Marché hebdomadaire', 'Administration publique', 'Tourisme de plateau', 'Services urbains'],
    investmentHighlights: [
      'Marché modernisé de Danyi-Apéyémé (hangars, stockage, forage solaire)',
      'Hub logistique moto/interurbain vers Adéta, Kpalimé et Lomé',
      'Accueil hôtelier et base de départ vers l’Abbaye de Dzogbégan',
    ],
    portalConfig: {
      accentColor: '#0F766E',
      emblemLabel: 'VILLE · CHEF-LIEU DE PRÉFECTURE',
      motto: 'Danyi-Apéyémé, cœur urbain et carrefour marchand du plateau',
      bannerUrl: '/images/danyi-marche.jpg',
      languagesSpoken: ['Ewé', 'Français'],
    },
    provenance: {
      status: 'official',
      source: 'Répertoire officiel des villes et chefs-lieux du Togo (INSEED / RGPH-5)',
      updatedAt: '2026-04-01',
    },
  },
  {
    id: 'tg-danyi-ville-elavagnon',
    countryIso2: 'TG',
    parentId: 'tg-danyi-2',
    levelCode: 'city',
    levelLabel: 'Ville (Chef-lieu communal)',
    name: 'Ville de Danyi-Elavagnon',
    slug: 'tg/danyi/danyi-2/ville-danyi-elavagnon',
    chefLieu: 'Centre urbain de Danyi-Elavagnon',
    lat: 7.2811,
    lng: 0.7111,
    summary:
      'Pôle urbain chef-lieu de la Commune de Danyi 2 (distinct du périmètre communal rural). Centre de regroupement cacao/café, services municipaux, paroisse, établissements scolaires et carrefour vers Ahlon et Kpéto-Evita.',
    governanceBody: 'Pôle urbain & guichet communal de la Ville de Danyi-Elavagnon',
    keySectors: ['Filière cacao & café', 'Services municipaux', 'Commerce inter-cantonal', 'Artisanat'],
    investmentHighlights: [
      'Plateforme de collecte et séchage solaire café/cacao de Danyi 2',
      'Guichet numérique communal et pôle jeunes entrepreneurs',
    ],
    portalConfig: {
      accentColor: '#0369A1',
      emblemLabel: 'VILLE · CHEF-LIEU DANYI 2',
      motto: 'Danyi-Elavagnon, pôle agro-commercial et administratif de Danyi 2',
      bannerUrl: '/images/danyi-hero-plateau.jpg',
      languagesSpoken: ['Ewé', 'Igo (Ahlon)', 'Français'],
    },
    provenance: {
      status: 'official',
      source: 'Découpage communal officiel du Togo (Commune de Danyi 2)',
      updatedAt: '2026-04-01',
    },
  },
];

// Les 46 villages officiels complémentaires (les 9 pilotes existants restent dans ADMINISTRATIVE_UNITS
// afin de préserver tous les liens étrangers existants = 55 villages officiels au total)
const RAW_ADDITIONAL_DANYI_VILLAGES: RawVillageSeed[] = [
  // --- CANTON DE DANYI-ATIGBA (11 complémentaires + 4 déjà pilotes : Apéyémé, Atigba-Centre, Dzogbégan, Wétropé = 15)
  { id: 'tg-danyi-v-adoglixo', cantonId: 'tg-danyi-1-atigba', cantonSlug: 'danyi-1/atigba', cantonLabel: 'Canton de Danyi-Atigba', communeLabel: 'Commune de Danyi 1', name: 'Adoglixo', lat: 7.168, lng: 0.698 },
  { id: 'tg-danyi-v-afiadenyigba', cantonId: 'tg-danyi-1-atigba', cantonSlug: 'danyi-1/atigba', cantonLabel: 'Canton de Danyi-Atigba', communeLabel: 'Commune de Danyi 1', name: 'Afiadényigba', lat: 7.292, lng: 0.695 },
  { id: 'tg-danyi-v-afugbadze', cantonId: 'tg-danyi-1-atigba', cantonSlug: 'danyi-1/atigba', cantonLabel: 'Canton de Danyi-Atigba', communeLabel: 'Commune de Danyi 1', name: 'Afugbadzé', lat: 7.175, lng: 0.691 },
  { id: 'tg-danyi-v-babahoe', cantonId: 'tg-danyi-1-atigba', cantonSlug: 'danyi-1/atigba', cantonLabel: 'Canton de Danyi-Atigba', communeLabel: 'Commune de Danyi 1', name: 'Babahoé', lat: 7.189, lng: 0.699 },
  { id: 'tg-danyi-v-evime', cantonId: 'tg-danyi-1-atigba', cantonSlug: 'danyi-1/atigba', cantonLabel: 'Canton de Danyi-Atigba', communeLabel: 'Commune de Danyi 1', name: 'Evimé', lat: 7.194, lng: 0.703 },
  { id: 'tg-danyi-v-gbaladze', cantonId: 'tg-danyi-1-atigba', cantonSlug: 'danyi-1/atigba', cantonLabel: 'Canton de Danyi-Atigba', communeLabel: 'Commune de Danyi 1', name: 'Gbaladzé', lat: 7.198, lng: 0.715 },
  { id: 'tg-danyi-v-medevunui', cantonId: 'tg-danyi-1-atigba', cantonSlug: 'danyi-1/atigba', cantonLabel: 'Canton de Danyi-Atigba', communeLabel: 'Commune de Danyi 1', name: 'Médévunui', lat: 7.162, lng: 0.696 },
  { id: 'tg-danyi-v-mempeasem', cantonId: 'tg-danyi-1-atigba', cantonSlug: 'danyi-1/atigba', cantonLabel: 'Canton de Danyi-Atigba', communeLabel: 'Commune de Danyi 1', name: 'Mempeasem', lat: 7.171, lng: 0.712 },
  { id: 'tg-danyi-v-ndzakli', cantonId: 'tg-danyi-1-atigba', cantonSlug: 'danyi-1/atigba', cantonLabel: 'Canton de Danyi-Atigba', communeLabel: 'Commune de Danyi 1', name: "N'Dzakli", lat: 7.155, lng: 0.689 },
  { id: 'tg-danyi-v-todome', cantonId: 'tg-danyi-1-atigba', cantonSlug: 'danyi-1/atigba', cantonLabel: 'Canton de Danyi-Atigba', communeLabel: 'Commune de Danyi 1', name: 'Todomé (Dalavé)', lat: 7.206, lng: 0.688 },
  { id: 'tg-danyi-v-tovi', cantonId: 'tg-danyi-1-atigba', cantonSlug: 'danyi-1/atigba', cantonLabel: 'Canton de Danyi-Atigba', communeLabel: 'Commune de Danyi 1', name: 'Tovi', lat: 7.184, lng: 0.718 },

  // --- CANTON DE DANYI-KAKPA (6 complémentaires + 1 déjà pilote : Kakpa-Centre = 7)
  { id: 'tg-danyi-v-dzedrame', cantonId: 'tg-danyi-1-kakpa', cantonSlug: 'danyi-1/kakpa', cantonLabel: 'Canton de Danyi-Kakpa', communeLabel: 'Commune de Danyi 1', name: 'Dzedramé', lat: 7.148, lng: 0.669 },
  { id: 'tg-danyi-v-gabi', cantonId: 'tg-danyi-1-kakpa', cantonSlug: 'danyi-1/kakpa', cantonLabel: 'Canton de Danyi-Kakpa', communeLabel: 'Commune de Danyi 1', name: 'Gabi', lat: 7.154, lng: 0.662 },
  { id: 'tg-danyi-v-keteme', cantonId: 'tg-danyi-1-kakpa', cantonSlug: 'danyi-1/kakpa', cantonLabel: 'Canton de Danyi-Kakpa', communeLabel: 'Commune de Danyi 1', name: 'Kétémé', lat: 7.163, lng: 0.674 },
  { id: 'tg-danyi-v-koudzragan', cantonId: 'tg-danyi-1-kakpa', cantonSlug: 'danyi-1/kakpa', cantonLabel: 'Canton de Danyi-Kakpa', communeLabel: 'Commune de Danyi 1', name: 'Koudzragan', lat: 7.142, lng: 0.638 },
  { id: 'tg-danyi-v-koudzravi', cantonId: 'tg-danyi-1-kakpa', cantonSlug: 'danyi-1/kakpa', cantonLabel: 'Canton de Danyi-Kakpa', communeLabel: 'Commune de Danyi 1', name: 'Koudzravi', lat: 7.144, lng: 0.646 },
  { id: 'tg-danyi-v-ndigbe', cantonId: 'tg-danyi-1-kakpa', cantonSlug: 'danyi-1/kakpa', cantonLabel: 'Canton de Danyi-Kakpa', communeLabel: 'Commune de Danyi 1', name: "N'Digbé", lat: 7.141, lng: 0.675, note: "Village historique de Danyi N'Digbé (Canton de Kakpa), proche de la forêt classée d'Assimé et haut lieu communautaire et scolaire du plateau." },

  // --- CANTON DE YIKPA (6 complémentaires + 1 déjà pilote : Yikpa-Dzigbé = 7)
  { id: 'tg-danyi-v-yikpa-agame', cantonId: 'tg-danyi-1-yikpa', cantonSlug: 'danyi-1/yikpa', cantonLabel: 'Canton de Yikpa', communeLabel: 'Commune de Danyi 1', name: 'Agamé (Yikpa)', lat: 7.149, lng: 0.618 },
  { id: 'tg-danyi-v-agoumatsa-todji', cantonId: 'tg-danyi-1-yikpa', cantonSlug: 'danyi-1/yikpa', cantonLabel: 'Canton de Yikpa', communeLabel: 'Commune de Danyi 1', name: 'Agoumatsa-Todji', lat: 7.136, lng: 0.608, note: 'Village frontalier de montagne du canton de Yikpa, réputé pour ses paysages forestiers, ses cascades et son potentiel écotouristique.' },
  { id: 'tg-danyi-v-kponoe', cantonId: 'tg-danyi-1-yikpa', cantonSlug: 'danyi-1/yikpa', cantonLabel: 'Canton de Yikpa', communeLabel: 'Commune de Danyi 1', name: 'Kponoé', lat: 7.157, lng: 0.625 },
  { id: 'tg-danyi-v-yikpa-anyigbe', cantonId: 'tg-danyi-1-yikpa', cantonSlug: 'danyi-1/yikpa', cantonLabel: 'Canton de Yikpa', communeLabel: 'Commune de Danyi 1', name: 'Yikpa-Anyigbé', lat: 7.147, lng: 0.612 },
  { id: 'tg-danyi-v-yikpa-dafo', cantonId: 'tg-danyi-1-yikpa', cantonSlug: 'danyi-1/yikpa', cantonLabel: 'Canton de Yikpa', communeLabel: 'Commune de Danyi 1', name: 'Yikpa-Dafo', lat: 7.152, lng: 0.616 },
  { id: 'tg-danyi-v-yikpa-nyuimabou', cantonId: 'tg-danyi-1-yikpa', cantonSlug: 'danyi-1/yikpa', cantonLabel: 'Canton de Yikpa', communeLabel: 'Commune de Danyi 1', name: 'Yikpa-Nyuimabou', lat: 7.161, lng: 0.621 },

  // --- CANTON DE DANYI-ELAVAGNON (7 complémentaires + 1 déjà pilote : Danyi-Elavagnon = 8)
  { id: 'tg-danyi-v-agbebenoxoe', cantonId: 'tg-danyi-2-elavagnon', cantonSlug: 'danyi-2/elavagnon', cantonLabel: 'Canton de Danyi-Elavagnon', communeLabel: 'Commune de Danyi 2', name: 'Agbébénoxoè', lat: 7.274, lng: 0.704 },
  { id: 'tg-danyi-v-amouta', cantonId: 'tg-danyi-2-elavagnon', cantonSlug: 'danyi-2/elavagnon', cantonLabel: 'Canton de Danyi-Elavagnon', communeLabel: 'Commune de Danyi 2', name: 'Amouta', lat: 7.269, lng: 0.716 },
  { id: 'tg-danyi-v-bave', cantonId: 'tg-danyi-2-elavagnon', cantonSlug: 'danyi-2/elavagnon', cantonLabel: 'Canton de Danyi-Elavagnon', communeLabel: 'Commune de Danyi 2', name: 'Bavé', lat: 7.285, lng: 0.702 },
  { id: 'tg-danyi-v-bossope', cantonId: 'tg-danyi-2-elavagnon', cantonSlug: 'danyi-2/elavagnon', cantonLabel: 'Canton de Danyi-Elavagnon', communeLabel: 'Commune de Danyi 2', name: 'Bossopé', lat: 7.278, lng: 0.721 },
  { id: 'tg-danyi-v-danyime', cantonId: 'tg-danyi-2-elavagnon', cantonSlug: 'danyi-2/elavagnon', cantonLabel: 'Canton de Danyi-Elavagnon', communeLabel: 'Commune de Danyi 2', name: 'Danyimé', lat: 7.265, lng: 0.699 },
  { id: 'tg-danyi-v-edzere', cantonId: 'tg-danyi-2-elavagnon', cantonSlug: 'danyi-2/elavagnon', cantonLabel: 'Canton de Danyi-Elavagnon', communeLabel: 'Commune de Danyi 2', name: 'Edzeré', lat: 7.291, lng: 0.714 },
  { id: 'tg-danyi-v-edzere-agokpo', cantonId: 'tg-danyi-2-elavagnon', cantonSlug: 'danyi-2/elavagnon', cantonLabel: 'Canton de Danyi-Elavagnon', communeLabel: 'Commune de Danyi 2', name: 'Edzere-Agokpo', lat: 7.295, lng: 0.719 },

  // --- CANTON D'AHLON (9 complémentaires + 1 déjà pilote : Ahlon-Bogo = 10)
  { id: 'tg-danyi-v-ahlon-agame', cantonId: 'tg-danyi-2-ahlon', cantonSlug: 'danyi-2/ahlon', cantonLabel: "Canton d'Ahlon", communeLabel: 'Commune de Danyi 2', name: 'Agamé (Ahlon)', lat: 7.284, lng: 0.648 },
  { id: 'tg-danyi-v-ahlon-denou', cantonId: 'tg-danyi-2-ahlon', cantonSlug: 'danyi-2/ahlon', cantonLabel: "Canton d'Ahlon", communeLabel: 'Commune de Danyi 2', name: 'Ahlon-Dénou', lat: 7.278, lng: 0.642 },
  { id: 'tg-danyi-v-akayo-1', cantonId: 'tg-danyi-2-ahlon', cantonSlug: 'danyi-2/ahlon', cantonLabel: "Canton d'Ahlon", communeLabel: 'Commune de Danyi 2', name: 'Akayo I', lat: 7.292, lng: 0.635 },
  { id: 'tg-danyi-v-akayo-2', cantonId: 'tg-danyi-2-ahlon', cantonSlug: 'danyi-2/ahlon', cantonLabel: "Canton d'Ahlon", communeLabel: 'Commune de Danyi 2', name: 'Akayo II', lat: 7.296, lng: 0.631 },
  { id: 'tg-danyi-v-awunadzasi', cantonId: 'tg-danyi-2-ahlon', cantonSlug: 'danyi-2/ahlon', cantonLabel: "Canton d'Ahlon", communeLabel: 'Commune de Danyi 2', name: 'Awunadzasi', lat: 7.271, lng: 0.639 },
  { id: 'tg-danyi-v-iba', cantonId: 'tg-danyi-2-ahlon', cantonSlug: 'danyi-2/ahlon', cantonLabel: "Canton d'Ahlon", communeLabel: 'Commune de Danyi 2', name: 'Iba (Usabini)', lat: 7.266, lng: 0.651 },
  { id: 'tg-danyi-v-itobole', cantonId: 'tg-danyi-2-ahlon', cantonSlug: 'danyi-2/ahlon', cantonLabel: "Canton d'Ahlon", communeLabel: 'Commune de Danyi 2', name: 'Itobolé', lat: 7.289, lng: 0.656 },
  { id: 'tg-danyi-v-sassanou', cantonId: 'tg-danyi-2-ahlon', cantonSlug: 'danyi-2/ahlon', cantonLabel: "Canton d'Ahlon", communeLabel: 'Commune de Danyi 2', name: 'Sassanou (Ilogo)', lat: 7.281, lng: 0.629, note: 'Village majeur de langue Igo (Ahlon) au nord-ouest de la préfecture de Danyi, pôle agricole et culturel du canton d’Ahlon.' },
  { id: 'tg-danyi-v-tinipe', cantonId: 'tg-danyi-2-ahlon', cantonSlug: 'danyi-2/ahlon', cantonLabel: "Canton d'Ahlon", communeLabel: 'Commune de Danyi 2', name: 'Tinipe (Edoublilé)', lat: 7.273, lng: 0.624 },

  // --- CANTON DE DANYI-KPÉTO-EVITA (7 complémentaires + 1 déjà pilote : Danyi-Kpéto-Evita = 8)
  { id: 'tg-danyi-v-akpaligo', cantonId: 'tg-danyi-2-kpeto-evita', cantonSlug: 'danyi-2/kpeto-evita', cantonLabel: 'Canton de Danyi-Kpéto-Evita', communeLabel: 'Commune de Danyi 2', name: 'Danyi-Akpaligo', lat: 7.258, lng: 0.742 },
  { id: 'tg-danyi-v-ankouvi', cantonId: 'tg-danyi-2-kpeto-evita', cantonSlug: 'danyi-2/kpeto-evita', cantonLabel: 'Canton de Danyi-Kpéto-Evita', communeLabel: 'Commune de Danyi 2', name: 'Danyi-Ankouvi', lat: 7.246, lng: 0.731 },
  { id: 'tg-danyi-v-dafo', cantonId: 'tg-danyi-2-kpeto-evita', cantonSlug: 'danyi-2/kpeto-evita', cantonLabel: 'Canton de Danyi-Kpéto-Evita', communeLabel: 'Commune de Danyi 2', name: 'Danyi-Dafo', lat: 7.251, lng: 0.718 },
  { id: 'tg-danyi-v-hiheatro', cantonId: 'tg-danyi-2-kpeto-evita', cantonSlug: 'danyi-2/kpeto-evita', cantonLabel: 'Canton de Danyi-Kpéto-Evita', communeLabel: 'Commune de Danyi 2', name: 'Danyi-Hihéatro', lat: 7.263, lng: 0.749 },
  { id: 'tg-danyi-v-nyanya', cantonId: 'tg-danyi-2-kpeto-evita', cantonSlug: 'danyi-2/kpeto-evita', cantonLabel: 'Canton de Danyi-Kpéto-Evita', communeLabel: 'Commune de Danyi 2', name: 'Danyi-Nyanya', lat: 7.241, lng: 0.745 },
  { id: 'tg-danyi-v-woeve', cantonId: 'tg-danyi-2-kpeto-evita', cantonSlug: 'danyi-2/kpeto-evita', cantonLabel: 'Canton de Danyi-Kpéto-Evita', communeLabel: 'Commune de Danyi 2', name: 'Danyi-Woevé', lat: 7.235, lng: 0.738 },
  { id: 'tg-danyi-v-togloxo', cantonId: 'tg-danyi-2-kpeto-evita', cantonSlug: 'danyi-2/kpeto-evita', cantonLabel: 'Canton de Danyi-Kpéto-Evita', communeLabel: 'Commune de Danyi 2', name: 'Togloxo (Danyi-Tokpè)', lat: 7.248, lng: 0.754 },
];

export const DANYI_ADDITIONAL_VILLAGES: AdministrativeUnit[] = RAW_ADDITIONAL_DANYI_VILLAGES.map(buildDanyiVillageUnit);

// ============================================================================
// DISTRICT AUTONOME DU GRAND LOMÉ (DAGL) — PORTAIL MÉTROPOLITAIN FÉDÉRÉ
// 1 District Autonome + 1 Ville métropolitaine + 2 Préfectures + 13 Communes
// ============================================================================

const GOLFE_COMMUNES: Array<{ id: string; name: string; chefLieu: string; lat: number; lng: number }> = [
  { id: 'tg-golfe-1', name: 'Commune du Golfe 1 (Bè-Est)', chefLieu: 'Bè-Kpota / Bè-Est', lat: 6.135, lng: 1.258 },
  { id: 'tg-golfe-2', name: 'Commune du Golfe 2 (Bè-Centre)', chefLieu: 'Hédzranawoé / Tokoin-Aéroport', lat: 6.161, lng: 1.242 },
  { id: 'tg-golfe-3', name: 'Commune du Golfe 3 (Bè-Ouest)', chefLieu: 'Doumasséssé / Lomé-Université', lat: 6.171, lng: 1.213 },
  { id: 'tg-golfe-4', name: 'Commune du Golfe 4 (Amoutivé)', chefLieu: 'Amoutivé / Nyékonakpoè', lat: 6.131, lng: 1.214 },
  { id: 'tg-golfe-5', name: 'Commune du Golfe 5 (Aflao-Gakli)', chefLieu: 'Aflao-Gakli / Agbalépédogan', lat: 6.178, lng: 1.186 },
  { id: 'tg-golfe-6', name: 'Commune du Golfe 6 (Baguida)', chefLieu: 'Baguida / Avépozo', lat: 6.162, lng: 1.318 },
  { id: 'tg-golfe-7', name: 'Commune du Golfe 7 (Aflao-Sagbado)', chefLieu: 'Aflao-Sagbado / Akato', lat: 6.185, lng: 1.132 },
];

const AGOE_COMMUNES: Array<{ id: string; name: string; chefLieu: string; lat: number; lng: number }> = [
  { id: 'tg-agoe-nyive-1', name: "Commune d'Agoè-Nyivé 1", chefLieu: 'Agoè-Assiyéyé / Centre', lat: 6.228, lng: 1.205 },
  { id: 'tg-agoe-nyive-2', name: "Commune d'Agoè-Nyivé 2 (Légbassito)", chefLieu: 'Légbassito', lat: 6.258, lng: 1.168 },
  { id: 'tg-agoe-nyive-3', name: "Commune d'Agoè-Nyivé 3 (Vakpossito)", chefLieu: 'Vakpossito', lat: 6.212, lng: 1.218 },
  { id: 'tg-agoe-nyive-4', name: "Commune d'Agoè-Nyivé 4 (Togblékopé)", chefLieu: 'Togblékopé', lat: 6.271, lng: 1.219 },
  { id: 'tg-agoe-nyive-5', name: "Commune d'Agoè-Nyivé 5 (Zanguéra)", chefLieu: 'Zanguéra / Sanguéra', lat: 6.235, lng: 1.138 },
  { id: 'tg-agoe-nyive-6', name: "Commune d'Agoè-Nyivé 6 (Adétikopé)", chefLieu: 'Adétikopé (PIA)', lat: 6.322, lng: 1.218 },
];

export const DAGL_METROPOLITAN_UNITS: AdministrativeUnit[] = [
  {
    id: 'tg-dagl',
    countryIso2: 'TG',
    parentId: 'tg',
    levelCode: 'district',
    levelLabel: 'District Autonome (Métropole)',
    name: 'District Autonome du Grand Lomé (DAGL)',
    slug: 'tg/dagl',
    chefLieu: 'Lomé (Siège du District Autonome)',
    lat: 6.1375,
    lng: 1.2123,
    summary:
      'Entité territoriale particulière dotée de la personnalité morale et de l’autonomie financière. Fédère les préfectures du Golfe et d’Agoè-Nyivé ainsi que leurs 13 communes autour des services métropolitains : Métropole 360, Clean Lomé, Mobility Lomé et Urbanisme 360.',
    cantonsOrSubdivisions: ['Préfecture du Golfe (7 communes)', "Préfecture d'Agoè-Nyivé (6 communes)", '13 Communes du Grand Lomé'],
    governanceBody: 'Gouvernorat & Conseil du District Autonome du Grand Lomé (DAGL)',
    keySectors: ['Propreté & Clean Lomé', 'Mobilité urbaine', 'Urbanisme & Voirie', 'Port & Plateforme Industrielle (PIA)', 'Services & Tech'],
    investmentHighlights: [
      'Coordination des 13 communes et escalade intercommunale des infrastructures',
      'Corridor économique Port Autonome de Lomé ↔ PIA Adétikopé ↔ Plateaux (Danyi)',
      'Portail métropolitain intégré aux 12 marketplaces NENYO',
    ],
    portalConfig: {
      accentColor: '#1E3A8A',
      emblemLabel: 'DAGL · MÉTROPOLE DU GRAND LOMÉ',
      motto: '13 communes fédérées · Métropole 360, Clean Lomé & Mobility Lomé',
      bannerUrl: '/images/region-maritime.jpg',
      languagesSpoken: ['Français', 'Ewé', 'Mina', 'Kabyè'],
    },
    provenance: {
      status: 'official',
      source: 'Loi portant création du District Autonome du Grand Lomé (dagl.tg)',
      updatedAt: '2026-04-01',
    },
  },
  {
    id: 'tg-ville-lome',
    countryIso2: 'TG',
    parentId: 'tg-dagl',
    levelCode: 'city',
    levelLabel: 'Ville métropolitaine',
    name: 'Ville de Lomé (Agglomération)',
    slug: 'tg/dagl/ville-lome',
    chefLieu: 'Lomé',
    lat: 6.1319,
    lng: 1.2228,
    summary:
      'Capitale économique et administrative du Togo, traitée comme pôle urbain distinct de ses 13 communes constitutives. Relais majeur de consommation et d’export pour les filières agricoles de Danyi.',
    governanceBody: 'Coordination urbaine métropolitaine du Grand Lomé',
    keySectors: ['Commerce & Port', 'Tourisme balnéaire', 'Services financiers & Tech', 'Logistique'],
    portalConfig: {
      accentColor: '#0F766E',
      emblemLabel: 'VILLE · CAPITALE DU TOGO',
      motto: 'Lomé, capitale maritime et hub d’échanges ouest-africain',
      bannerUrl: '/images/region-maritime.jpg',
      languagesSpoken: ['Français', 'Ewé', 'Mina'],
    },
    provenance: { status: 'official', source: 'Répertoire officiel des villes du Togo (INSEED)', updatedAt: '2026-04-01' },
  },
  {
    id: 'tg-golfe',
    countryIso2: 'TG',
    parentId: 'tg-dagl',
    levelCode: 'prefecture',
    levelLabel: 'Préfecture',
    name: 'Préfecture du Golfe',
    slug: 'tg/dagl/golfe',
    chefLieu: 'Lomé',
    lat: 6.148,
    lng: 1.224,
    summary:
      'Préfecture côtière du District Autonome du Grand Lomé regroupant les 7 communes du Golfe (Golfe 1 à Golfe 7), de Bè à Baguida et d’Aflao-Gakli à Sagbado.',
    cantonsOrSubdivisions: ['Golfe 1', 'Golfe 2', 'Golfe 3', 'Golfe 4', 'Golfe 5', 'Golfe 6', 'Golfe 7'],
    governanceBody: 'Préfecture du Golfe · Coordination des 7 communes',
    keySectors: ['Commerce', 'Port & Logistique', 'Services', 'Tourisme côtier'],
    portalConfig: {
      accentColor: '#1D4ED8',
      emblemLabel: 'PRÉFECTURE · GOLFE (7 COMMUNES)',
      motto: '7 communes littorales et urbaines fédérées au sein du DAGL',
      bannerUrl: '/images/region-maritime.jpg',
    },
    provenance: { status: 'official', source: 'DAGL / Découpage administratif officiel du Togo', updatedAt: '2026-04-01' },
  },
  {
    id: 'tg-agoe-nyive',
    countryIso2: 'TG',
    parentId: 'tg-dagl',
    levelCode: 'prefecture',
    levelLabel: 'Préfecture',
    name: "Préfecture d'Agoè-Nyivé",
    slug: 'tg/dagl/agoe-nyive',
    chefLieu: 'Agoè-Nyivé',
    lat: 6.245,
    lng: 1.195,
    summary:
      'Préfecture nord du District Autonome du Grand Lomé regroupant les 6 communes d’Agoè-Nyivé (Agoè-Nyivé 1 à 6), incluant la Plateforme Industrielle d’Adétikopé (PIA) et les grands axes vers l’intérieur du pays.',
    cantonsOrSubdivisions: ['Agoè-Nyivé 1', 'Agoè-Nyivé 2', 'Agoè-Nyivé 3', 'Agoè-Nyivé 4', 'Agoè-Nyivé 5', 'Agoè-Nyivé 6'],
    governanceBody: "Préfecture d'Agoè-Nyivé · Coordination des 6 communes",
    keySectors: ['Industrie & PIA Adétikopé', 'Logistique RN1', 'Habitat & Urbanisme', 'Commerce'],
    portalConfig: {
      accentColor: '#0369A1',
      emblemLabel: "PRÉFECTURE · AGOÈ-NYIVÉ (6 COMMUNES)",
      motto: 'Pôle industriel et résidentiel nord du Grand Lomé',
      bannerUrl: '/images/region-maritime.jpg',
    },
    provenance: { status: 'official', source: 'DAGL / Découpage administratif officiel du Togo', updatedAt: '2026-04-01' },
  },
  ...GOLFE_COMMUNES.map(
    (c): AdministrativeUnit => ({
      id: c.id,
      countryIso2: 'TG',
      parentId: 'tg-golfe',
      levelCode: 'commune',
      levelLabel: 'Commune (DAGL)',
      name: c.name,
      slug: `tg/dagl/golfe/${c.id.replace('tg-', '')}`,
      chefLieu: c.chefLieu,
      lat: c.lat,
      lng: c.lng,
      summary: `${c.name}, l’une des 13 communes du District Autonome du Grand Lomé. Dispose de son propre guichet e-gouvernement, de son budget participatif et de l’escalade métropolitaine vers le DAGL.`,
      governanceBody: `Mairie de ${c.name} · Conseil Municipal`,
      keySectors: ['Services municipaux', 'Commerce urbain', 'Propreté & Voirie', 'Entrepreneuriat'],
      portalConfig: {
        accentColor: '#1E40AF',
        emblemLabel: 'COMMUNE · GRAND LOMÉ',
        motto: `${c.name} : guichet citoyen connecté au DAGL`,
        bannerUrl: '/images/region-maritime.jpg',
      },
      provenance: { status: 'official', source: 'Répertoire officiel des 13 communes du DAGL (dagl.tg)', updatedAt: '2026-04-01' },
    })
  ),
  ...AGOE_COMMUNES.map(
    (c): AdministrativeUnit => ({
      id: c.id,
      countryIso2: 'TG',
      parentId: 'tg-agoe-nyive',
      levelCode: 'commune',
      levelLabel: 'Commune (DAGL)',
      name: c.name,
      slug: `tg/dagl/agoe-nyive/${c.id.replace('tg-', '')}`,
      chefLieu: c.chefLieu,
      lat: c.lat,
      lng: c.lng,
      summary: `${c.name}, l’une des 13 communes du District Autonome du Grand Lomé (Préfecture d’Agoè-Nyivé). Guichet communal autonome, signalement urbain et liaison intercommunale DAGL.`,
      governanceBody: `Mairie de ${c.name} · Conseil Municipal`,
      keySectors: ['Urbanisme & Logistique', 'Industrie & Artisanat', 'Services citoyens'],
      portalConfig: {
        accentColor: '#0369A1',
        emblemLabel: 'COMMUNE · GRAND LOMÉ',
        motto: `${c.name} : administration locale connectée au DAGL`,
        bannerUrl: '/images/region-maritime.jpg',
      },
      provenance: { status: 'official', source: 'Répertoire officiel des 13 communes du DAGL (dagl.tg)', updatedAt: '2026-04-01' },
    })
  ),
];
