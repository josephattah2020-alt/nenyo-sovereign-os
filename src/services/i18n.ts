// NENYO V10.0 — Moteur Multilingue Opérationnel (12 Langues + RTL Arabe)
// Propriété : HorizonXpert

export type AppLang =
  | 'fr'
  | 'en'
  | 'ar'
  | 'pt'
  | 'es'
  | 'sw'
  | 'ee'
  | 'bm'
  | 'wo'
  | 'ha'
  | 'yo'
  | 'zh';

export interface LanguageMeta {
  code: AppLang;
  short: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  { code: 'fr', short: 'FR', nativeName: 'Français', dir: 'ltr' },
  { code: 'en', short: 'EN', nativeName: 'English', dir: 'ltr' },
  { code: 'ee', short: 'EE', nativeName: 'Eʋegbe (Ewé)', dir: 'ltr' },
  { code: 'bm', short: 'BM', nativeName: 'Bamanankan', dir: 'ltr' },
  { code: 'wo', short: 'WO', nativeName: 'Wolof', dir: 'ltr' },
  { code: 'ha', short: 'HA', nativeName: 'Hausa', dir: 'ltr' },
  { code: 'yo', short: 'YO', nativeName: 'Yorùbá', dir: 'ltr' },
  { code: 'sw', short: 'SW', nativeName: 'Kiswahili', dir: 'ltr' },
  { code: 'ar', short: 'AR', nativeName: 'العربية', dir: 'rtl' },
  { code: 'pt', short: 'PT', nativeName: 'Português', dir: 'ltr' },
  { code: 'es', short: 'ES', nativeName: 'Español', dir: 'ltr' },
  { code: 'zh', short: 'ZH', nativeName: '中文', dir: 'ltr' },
];

export interface UiDictionary {
  envDemo: string;
  envLive: string;
  liteOff: string;
  liteOn: string;
  dark: string;
  light: string;
  navHome: string;
  navTerritories: string;
  navMarket: string;
  navProjects: string;
  navObservatory: string;
  navAccount: string;
  signIn: string;
  mySpace: string;
  switchLabel: string;
  clearLabel: string;
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  searchPlaceholder: string;
  exploreBtn: string;
  projectsBtn: string;
  needsTitle: string;
  needsSubtitle: string;
  footerTagline: string;
  // V10.0 — 8 Piliers & Architecture Fédérée
  ecosystemKicker: string;
  ecosystemTitle: string;
  ecosystemSubtitle: string;
  federationKicker: string;
  federationTitle: string;
  federationSubtitle: string;
  territoriesKicker: string;
  territoriesTitle: string;
  territoriesSubtitle: string;
  visitPortal: string;
  pilotProjectsKicker: string;
  pilotProjectsTitle: string;
  pilotProjectsSubtitle: string;
  viewProjectProofs: string;
  budgetTarget: string;
  mobilizedVerified: string;
  pilotActiveBadge: string;
  // V10.0 — 8 Espaces Territoriaux
  spaceInstitutional: string;
  spaceTerritory: string;
  spaceServices: string;
  spaceEconomy: string;
  spaceDevelopment: string;
  spacePopulation: string;
  spaceInformation: string;
  spaceObservatory: string;
  backOfficeBtn: string;
  copyUrlBtn: string;
  urlCopied: string;
  // V10.0 — 12 Marketplaces
  marketsKicker: string;
  marketsTitle: string;
  marketsSubtitle: string;
  publishOffer: string;
  allMarkets: string;
  searchMarketsPlaceholder: string;
  allTerritoriesScope: string;
  activeTerritoryScope: string;
  openMarket: string;
  backToHub: string;
  rfqTab: string;
  tradeRoomTab: string;
  logisticsTab: string;
  offersCount: string;
  submitAction: string;
  requestQuote: string;
  bookNow: string;
  applyNow: string;
  orderNow: string;
  savedConfirmation: string;
  noResultsTitle: string;
  noResultsSub: string;
}

const FR_BASE: UiDictionary = {
  envDemo: 'NENYO · Pilote Danyi & Togo',
  envLive: 'NENYO · Cloud Souverain',
  liteOff: '3G',
  liteOn: 'Éco',
  dark: 'Nuit',
  light: 'Jour',
  navHome: 'Accueil',
  navTerritories: 'Territoires',
  navMarket: 'Marchés',
  navProjects: 'Projets',
  navObservatory: 'Observatoire',
  navAccount: 'Compte',
  signIn: 'Connexion',
  mySpace: 'Mon espace',
  switchLabel: 'Changer',
  clearLabel: 'Effacer',
  heroBadge: 'INFRASTRUCTURE NUMÉRIQUE TERRITORIALE PANAFRICAINE · HORIZONXPERT',
  heroTitle: 'Connecter les territoires. Transformer les vies.',
  heroSubtitle:
    'La plateforme souveraine fédérée qui dote chaque village, canton, commune, préfecture, métropole et pays de son propre portail autonome, de ses 12 marketplaces et de son observatoire vérifié.',
  searchPlaceholder: 'Rechercher Danyi, Wétropé, DAGL, café, projet…',
  exploreBtn: 'Ouvrir le portail',
  projectsBtn: 'Projets & Investir',
  needsTitle: 'Marché des Besoins',
  needsSubtitle: 'Besoins prioritaires exprimés par les localités',
  footerTagline: 'Propriété exclusive d’HorizonXpert — Infrastructure numérique territoriale fédérée.',
  ecosystemKicker: 'ÉCOSYSTÈME NENYO · 8 PILIERS INTERCONNECTÉS',
  ecosystemTitle: 'Une architecture complète, du village au continent',
  ecosystemSubtitle:
    'Huit domaines opérationnels reliés par une identité unique, un graphe territorial officiel et une traçabilité vérifiable.',
  federationKicker: 'ARCHITECTURE FÉDÉRÉE · 4 NIVEAUX AUTONOMES',
  federationTitle: 'Chaque territoire est un produit numérique complet',
  federationSubtitle:
    'Navigation directe entre le niveau continental, sous-régional, national et chaque collectivité locale.',
  territoriesKicker: 'PORTAILS TERRITORIAUX OFFICIELS',
  territoriesTitle: 'Explorer les sous-sites autonomes',
  territoriesSubtitle:
    'Préfecture pilote de Danyi (2 communes, 2 villes, 6 cantons, 55 villages), District Autonome du Grand Lomé (13 communes) et 5 régions du Togo.',
  visitPortal: 'Ouvrir le portail',
  pilotProjectsKicker: 'DÉVELOPPEMENT & TRAÇABILITÉ TERRAIN',
  pilotProjectsTitle: 'Projets territoriaux documentés',
  pilotProjectsSubtitle:
    'Suivi par jalons, factures vérifiées et preuves photographiques géolocalisées.',
  viewProjectProofs: 'Dossier projet & preuves',
  budgetTarget: 'Budget cible',
  mobilizedVerified: 'Mobilisé vérifié',
  pilotActiveBadge: 'Pilote actif',
  spaceInstitutional: 'Institutionnel',
  spaceTerritory: 'Territoire',
  spaceServices: 'Services',
  spaceEconomy: 'Économie',
  spaceDevelopment: 'Développement',
  spacePopulation: 'Population',
  spaceInformation: 'Information',
  spaceObservatory: 'Observatoire',
  backOfficeBtn: 'Espace de gestion du territoire',
  copyUrlBtn: 'Copier le lien du portail',
  urlCopied: 'Lien copié',
  marketsKicker: 'NENYO MARKETS · 12 MARKETPLACES SPÉCIALISÉES',
  marketsTitle: 'L’économie locale et panafricaine en action',
  marketsSubtitle:
    'Douze plateformes métier dotées chacune de son catalogue, de son workflow transactionnel, du Reverse RFQ et de NENYO Logistics.',
  publishOffer: 'Publier une offre',
  allMarkets: 'Les 12 marchés',
  searchMarketsPlaceholder: 'Rechercher un produit, service, terrain, emploi, circuit…',
  allTerritoriesScope: 'Réseau panafricain',
  activeTerritoryScope: 'Territoire actif',
  openMarket: 'Entrer dans le marché',
  backToHub: 'Tous les 12 marchés',
  rfqTab: 'Devis inversé (RFQ)',
  tradeRoomTab: 'Trade Room B2B',
  logisticsTab: 'NENYO Logistics',
  offersCount: 'offres actives',
  submitAction: 'Valider et enregistrer',
  requestQuote: 'Demander un devis',
  bookNow: 'Réserver',
  applyNow: 'Postuler',
  orderNow: 'Commander',
  savedConfirmation: 'Enregistré avec succès dans votre espace territorial.',
  noResultsTitle: 'Aucune offre sur ce filtre',
  noResultsSub: 'Élargissez la recherche au réseau panafricain ou publiez la première offre.',
};

const EN_BASE: UiDictionary = {
  envDemo: 'NENYO · Danyi & Togo Pilot',
  envLive: 'NENYO · Sovereign Cloud',
  liteOff: '3G',
  liteOn: 'Lite',
  dark: 'Dark',
  light: 'Light',
  navHome: 'Home',
  navTerritories: 'Territories',
  navMarket: 'Markets',
  navProjects: 'Projects',
  navObservatory: 'Observatory',
  navAccount: 'Account',
  signIn: 'Sign in',
  mySpace: 'My space',
  switchLabel: 'Switch',
  clearLabel: 'Clear',
  heroBadge: 'PAN-AFRICAN TERRITORIAL DIGITAL INFRASTRUCTURE · HORIZONXPERT',
  heroTitle: 'Connecting territories. Transforming lives.',
  heroSubtitle:
    'The federated sovereign platform giving every village, canton, municipality, prefecture, metropolis and nation its own autonomous portal, 12 specialized marketplaces and verified observatory.',
  searchPlaceholder: 'Search Danyi, Wetrope, DAGL, coffee, project…',
  exploreBtn: 'Open portal',
  projectsBtn: 'Projects & Invest',
  needsTitle: 'Territorial Needs',
  needsSubtitle: 'Priority needs voiced by local communities',
  footerTagline: 'Exclusively owned by HorizonXpert — Federated Territorial Digital Infrastructure.',
  ecosystemKicker: 'NENYO ECOSYSTEM · 8 INTERCONNECTED PILLARS',
  ecosystemTitle: 'A complete architecture, from village to continent',
  ecosystemSubtitle:
    'Eight operational domains connected by one identity, an official territorial graph and verifiable proof-of-impact.',
  federationKicker: 'FEDERATED ARCHITECTURE · 4 AUTONOMOUS TIERS',
  federationTitle: 'Every territory operates as a full digital product',
  federationSubtitle:
    'Direct navigation across continental, regional, national and local territorial portals.',
  territoriesKicker: 'OFFICIAL TERRITORIAL PORTALS',
  territoriesTitle: 'Explore autonomous sub-portals',
  territoriesSubtitle:
    'Pilot Prefecture of Danyi (2 municipalities, 2 towns, 6 cantons, 55 villages), Greater Lomé Autonomous District (13 municipalities) and Togo’s 5 regions.',
  visitPortal: 'Open portal',
  pilotProjectsKicker: 'DEVELOPMENT & FIELD TRACEABILITY',
  pilotProjectsTitle: 'Documented territorial projects',
  pilotProjectsSubtitle:
    'Milestone tracking, verified invoices and geolocated field proof.',
  viewProjectProofs: 'Project file & proofs',
  budgetTarget: 'Target budget',
  mobilizedVerified: 'Verified raised',
  pilotActiveBadge: 'Active pilot',
  spaceInstitutional: 'Institutional',
  spaceTerritory: 'Territory',
  spaceServices: 'Services',
  spaceEconomy: 'Economy',
  spaceDevelopment: 'Development',
  spacePopulation: 'Population',
  spaceInformation: 'Information',
  spaceObservatory: 'Observatory',
  backOfficeBtn: 'Territory management workspace',
  copyUrlBtn: 'Copy portal URL',
  urlCopied: 'Link copied',
  marketsKicker: 'NENYO MARKETS · 12 SPECIALIZED MARKETPLACES',
  marketsTitle: 'Local and pan-African commerce in action',
  marketsSubtitle:
    'Twelve dedicated vertical platforms with specialized catalogs, transactional workflows, Reverse RFQ and NENYO Logistics.',
  publishOffer: 'Publish an offer',
  allMarkets: 'All 12 markets',
  searchMarketsPlaceholder: 'Search product, service, land, job, tour…',
  allTerritoriesScope: 'Pan-African network',
  activeTerritoryScope: 'Active territory',
  openMarket: 'Enter marketplace',
  backToHub: 'All 12 markets',
  rfqTab: 'Reverse RFQ',
  tradeRoomTab: 'B2B Trade Room',
  logisticsTab: 'NENYO Logistics',
  offersCount: 'active listings',
  submitAction: 'Save & submit',
  requestQuote: 'Request quote',
  bookNow: 'Book now',
  applyNow: 'Apply now',
  orderNow: 'Order now',
  savedConfirmation: 'Successfully saved to your territorial workspace.',
  noResultsTitle: 'No offers match this filter',
  noResultsSub: 'Switch to the pan-African network or publish the first listing.',
};

const EE_BASE: UiDictionary = {
  ...FR_BASE,
  envDemo: 'NENYO · Danyi kple Togo',
  envLive: 'NENYO · Cloud',
  navHome: 'Aƒe',
  navTerritories: 'Anyigbawo',
  navMarket: 'Asime',
  navProjects: 'Dɔwɔwɔwo',
  navObservatory: 'Ŋkuléle',
  navAccount: 'Nye Akɔnta',
  heroTitle: 'Míekpe anyigbawo ɖekae. Míetrɔa agbewo.',
  heroSubtitle:
    'Afrika ƒe mɔ̃ɖaŋu gã si naa kɔƒe, nuto, du kple dukɔ ɖesiaɖe eƒe agbo, asime 12 kple dɔwɔwɔwo ƒe kpɔɖeŋu vavã.',
  searchPlaceholder: 'Di Danyi, Wétropé, DAGL, kɔfi, dɔwɔwɔ…',
  exploreBtn: 'Ʋu agbo la',
  projectsBtn: 'Dɔwɔwɔwo',
  visitPortal: 'Ʋu anyigba ƒe agbo',
  marketsTitle: 'Asime 12 siwo le dɔ wɔm',
  publishOffer: 'Da nu ɖe asi me',
  openMarket: 'Ge ɖe asime',
  backToHub: 'Asime 12 la katã',
  orderNow: 'Ƒle fifia',
  requestQuote: 'Bia asi',
  bookNow: 'Lé teƒe',
  applyNow: 'Dɔ lɛta ɖa',
};

const AR_BASE: UiDictionary = {
  ...EN_BASE,
  envDemo: 'NENYO · داني وتوغو',
  envLive: 'NENYO · السحابة السيادية',
  liteOff: '3G',
  liteOn: 'خفيف',
  dark: 'داكن',
  light: 'فاتح',
  navHome: 'الرئيسية',
  navTerritories: 'الأقاليم',
  navMarket: 'الأسواق',
  navProjects: 'المشاريع',
  navObservatory: 'المرصد',
  navAccount: 'حسابي',
  heroBadge: 'البنية الرقمية الإقليمية الإفريقية · HORIZONXPERT',
  heroTitle: 'ربط الأقاليم. تغيير الحياة.',
  heroSubtitle:
    'المنصة الإفريقية الفيدرالية التي تمنح كل قرية وبلدية ومحافظة ودولة بوابتها المستقلة و12 سوقاً متخصصاً ومرصداً موثقاً.',
  searchPlaceholder: 'ابحث عن داني، لومي، مشروع، منتج…',
  exploreBtn: 'افتح البوابة',
  projectsBtn: 'المشاريع والاستثمار',
  ecosystemTitle: 'بنية متكاملة من القرية إلى القارة',
  federationTitle: 'كل إقليم منتج رقمي متكامل ومستقل',
  territoriesTitle: 'استكشف البوابات الإقليمية المستقلة',
  visitPortal: 'افتح البوابة',
  marketsKicker: 'أسواق NENYO · 12 سوقاً متخصصاً',
  marketsTitle: 'الاقتصاد المحلي والإفريقي في الميدان',
  publishOffer: 'انشر عرضاً',
  openMarket: 'ادخل السوق',
  backToHub: 'جميع الأسواق الـ 12',
  orderNow: 'اطلب الآن',
  requestQuote: 'اطلب عرض سعر',
  bookNow: 'احجز الآن',
  applyNow: 'قدّم الآن',
  copyUrlBtn: 'نسخ رابط البوابة',
  urlCopied: 'تم النسخ',
};

const PT_BASE: UiDictionary = {
  ...EN_BASE,
  envDemo: 'NENYO · Piloto Danyi & Togo',
  navHome: 'Início',
  navTerritories: 'Territórios',
  navMarket: 'Mercados',
  navProjects: 'Projetos',
  navObservatory: 'Observatório',
  navAccount: 'Conta',
  heroTitle: 'Conectar territórios. Transformar vidas.',
  heroSubtitle:
    'A infraestrutura digital federada que dá a cada aldeia, município, prefeitura e país o seu portal autónomo e 12 mercados especializados.',
  exploreBtn: 'Abrir portal',
  projectsBtn: 'Projetos e Investir',
  visitPortal: 'Abrir portal',
  marketsTitle: '12 Mercados Especializados',
  publishOffer: 'Publicar oferta',
  openMarket: 'Entrar no mercado',
  backToHub: 'Todos os 12 mercados',
  orderNow: 'Encomendar',
  requestQuote: 'Pedir orçamento',
  bookNow: 'Reservar',
  applyNow: 'Candidatar-se',
};

const ES_BASE: UiDictionary = {
  ...EN_BASE,
  envDemo: 'NENYO · Piloto Danyi & Togo',
  navHome: 'Inicio',
  navTerritories: 'Territorios',
  navMarket: 'Mercados',
  navProjects: 'Proyectos',
  navObservatory: 'Observatorio',
  navAccount: 'Cuenta',
  heroTitle: 'Conectar territorios. Transformar vidas.',
  heroSubtitle:
    'La infraestructura digital federada que dota a cada aldea, municipio, prefectura y país de su portal autónomo y 12 mercados especializados.',
  exploreBtn: 'Abrir portal',
  projectsBtn: 'Proyectos e Inversión',
  visitPortal: 'Abrir portal',
  marketsTitle: '12 Mercados Especializados',
  publishOffer: 'Publicar oferta',
  openMarket: 'Entrar al mercado',
  backToHub: 'Los 12 mercados',
  orderNow: 'Pedir ahora',
  requestQuote: 'Solicitar cotización',
  bookNow: 'Reservar',
  applyNow: 'Postular',
};

const SW_BASE: UiDictionary = {
  ...EN_BASE,
  navHome: 'Mwanzo',
  navTerritories: 'Maeneo',
  navMarket: 'Masoko',
  navProjects: 'Miradi',
  navObservatory: 'Uangalizi',
  navAccount: 'Akaunti',
  heroTitle: 'Kuunganisha maeneo. Kubadilisha maisha.',
  exploreBtn: 'Fungua tovuti',
  projectsBtn: 'Miradi',
  visitPortal: 'Fungua tovuti',
  marketsTitle: 'Masoko 12 Maalum',
  publishOffer: 'Chapisha tangazo',
  openMarket: 'Ingia sokoni',
  orderNow: 'Agiza sasa',
  requestQuote: 'Omba bei',
  bookNow: 'Hifadhi sasa',
  applyNow: 'Omba kazi',
};

const ZH_BASE: UiDictionary = {
  ...EN_BASE,
  navHome: '首页',
  navTerritories: '领地门户',
  navMarket: '12大市场',
  navProjects: '发展项目',
  navObservatory: '观测站',
  navAccount: '我的账户',
  heroTitle: '连接非洲领地，改变当地生活。',
  heroSubtitle: '联邦式数字基础设施：为每个村庄、市镇、省区与国家提供独立门户、12大专业市场与可验证的项目追踪。',
  exploreBtn: '打开门户',
  projectsBtn: '项目与投资',
  visitPortal: '进入门户',
  marketsTitle: '12大专业市场平台',
  publishOffer: '发布供应',
  openMarket: '进入市场',
  backToHub: '返回12大市场',
  orderNow: '立即下单',
  requestQuote: '询价 (RFQ)',
  bookNow: '立即预订',
  applyNow: '立即申请',
};

export const UI_COPY: Record<AppLang, UiDictionary> = {
  fr: FR_BASE,
  en: EN_BASE,
  ee: EE_BASE,
  ar: AR_BASE,
  pt: PT_BASE,
  es: ES_BASE,
  sw: SW_BASE,
  bm: {
    ...FR_BASE,
    navHome: 'So',
    navTerritories: 'Jamanaw',
    navMarket: 'Suguw',
    navProjects: 'Baaraw',
    navAccount: 'N ka so',
    heroTitle: 'Ka jamanaw tugun ɲɔgɔn na. Ka ɲɛnamaya yɛlɛma.',
    exploreBtn: 'A dayɛlɛ',
    visitPortal: 'A dayɛlɛ',
  },
  wo: {
    ...FR_BASE,
    navHome: 'Dallu',
    navTerritories: 'Gox yi',
    navMarket: 'Jaayukaay',
    navProjects: 'Projet yi',
    navAccount: 'Sama xët',
    heroTitle: 'Lëkkale gox yi. Soppi dundin wi.',
    exploreBtn: 'Ubbi buntu bi',
    visitPortal: 'Ubbi buntu bi',
  },
  ha: {
    ...EN_BASE,
    navHome: 'Gida',
    navTerritories: 'Yankuna',
    navMarket: 'Kasuwanni',
    navProjects: 'Ayyuka',
    navAccount: 'Asusu',
    heroTitle: 'Haɗa yankuna. Sauya rayuwa.',
    exploreBtn: 'Buɗe shafi',
    visitPortal: 'Buɗe shafi',
  },
  yo: {
    ...EN_BASE,
    navHome: 'Ilé',
    navTerritories: 'Agbègbè',
    navMarket: 'Ọjà',
    navProjects: 'Iṣẹ́',
    navAccount: 'Àkọọ́lẹ̀',
    heroTitle: 'Ìsopọ̀ agbègbè. Ìyípadà ìgbésí ayé.',
    exploreBtn: 'Ṣí ẹnu-ọ̀nà',
    visitPortal: 'Ṣí ẹnu-ọ̀nà',
  },
  zh: ZH_BASE,
};

export function getLangCopy(lang: AppLang): UiDictionary {
  return UI_COPY[lang] || FR_BASE;
}
