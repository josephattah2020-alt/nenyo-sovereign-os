// NENYO V10.1 — Moteur Multilingue International (5 Langues Officielles + RTL Arabe)
// Propriété : HorizonXpert

export type AppLang = 'fr' | 'en' | 'pt' | 'es' | 'ar' | 'ee' | 'kb';

export interface LanguageMeta {
  code: AppLang;
  short: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  { code: 'fr', short: 'FR', nativeName: 'Français', dir: 'ltr' },
  { code: 'en', short: 'EN', nativeName: 'English', dir: 'ltr' },
  { code: 'pt', short: 'PT', nativeName: 'Português', dir: 'ltr' },
  { code: 'es', short: 'ES', nativeName: 'Español', dir: 'ltr' },
  { code: 'ar', short: 'AR', nativeName: 'العربية', dir: 'rtl' },
  { code: 'ee', short: 'EE', nativeName: 'Eʋegbe (Éwé)', dir: 'ltr' },
  { code: 'kb', short: 'KB', nativeName: 'Kabɩyɛ (Kabyè)', dir: 'ltr' },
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
  envDemo: 'NENYO',
  envLive: 'NENYO · Cloud',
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
  heroBadge: 'HORIZONXPERT · INFRASTRUCTURE PANAFRICAINE',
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
  envDemo: 'NENYO',
  envLive: 'NENYO · Cloud',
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
  heroBadge: 'HORIZONXPERT · PAN-AFRICAN INFRASTRUCTURE',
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

const PT_BASE: UiDictionary = {
  ...EN_BASE,
  liteOn: 'Eco',
  dark: 'Noite',
  light: 'Dia',
  navHome: 'Início',
  navTerritories: 'Territórios',
  navMarket: 'Mercados',
  navProjects: 'Projetos',
  navObservatory: 'Observatório',
  navAccount: 'Conta',
  heroBadge: 'HORIZONXPERT · INFRAESTRUTURA PAN-AFRICANA',
  heroTitle: 'Conectar territórios. Transformar vidas.',
  heroSubtitle:
    'A infraestrutura digital federada que oferece a cada aldeia, município, prefeitura, metrópole e país o seu portal autónomo e 12 mercados especializados.',
  searchPlaceholder: 'Pesquisar Danyi, Lomé, café, projeto…',
  exploreBtn: 'Abrir portal',
  projectsBtn: 'Projetos e Investir',
  ecosystemKicker: 'ECOSSISTEMA NENYO · 8 PILARES INTERLIGADOS',
  ecosystemTitle: 'Uma arquitetura completa, da aldeia ao continente',
  ecosystemSubtitle: 'Oito domínios operacionais ligados por uma identidade única e dados verificáveis.',
  federationKicker: 'ARQUITETURA FEDERADA · 4 NÍVEIS AUTÓNOMOS',
  federationTitle: 'Cada território é um produto digital completo',
  territoriesKicker: 'PORTAIS TERRITORIAIS OFICIAIS',
  territoriesTitle: 'Explorar os portais autónomos',
  visitPortal: 'Abrir portal',
  pilotProjectsTitle: 'Projetos territoriais documentados',
  viewProjectProofs: 'Dossiê do projeto e provas',
  budgetTarget: 'Orçamento alvo',
  mobilizedVerified: 'Mobilizado verificado',
  pilotActiveBadge: 'Piloto ativo',
  marketsKicker: 'NENYO MARKETS · 12 MERCADOS ESPECIALIZADOS',
  marketsTitle: 'A economia local e pan-africana em ação',
  publishOffer: 'Publicar oferta',
  allMarkets: 'Os 12 mercados',
  openMarket: 'Entrar no mercado',
  backToHub: 'Todos os 12 mercados',
  orderNow: 'Encomendar',
  requestQuote: 'Pedir orçamento',
  bookNow: 'Reservar',
  applyNow: 'Candidatar-se',
  submitAction: 'Validar e guardar',
  savedConfirmation: 'Guardado com sucesso no seu espaço territorial.',
};

const ES_BASE: UiDictionary = {
  ...EN_BASE,
  liteOn: 'Eco',
  dark: 'Noche',
  light: 'Día',
  navHome: 'Inicio',
  navTerritories: 'Territorios',
  navMarket: 'Mercados',
  navProjects: 'Proyectos',
  navObservatory: 'Observatorio',
  navAccount: 'Cuenta',
  heroBadge: 'HORIZONXPERT · INFRAESTRUCTURA PANAFRICANA',
  heroTitle: 'Conectar territorios. Transformar vidas.',
  heroSubtitle:
    'La infraestructura digital federada que dota a cada aldea, municipio, prefectura, metrópoli y país de su portal autónomo y 12 mercados especializados.',
  searchPlaceholder: 'Buscar Danyi, Lomé, café, proyecto…',
  exploreBtn: 'Abrir portal',
  projectsBtn: 'Proyectos e Inversión',
  ecosystemKicker: 'ECOSISTEMA NENYO · 8 PILARES INTERCONECTADOS',
  ecosystemTitle: 'Una arquitectura completa, de la aldea al continente',
  ecosystemSubtitle: 'Ocho dominios operativos conectados por una identidad única y trazabilidad verificable.',
  federationKicker: 'ARQUITECTURA FEDERADA · 4 NIVELES AUTÓNOMOS',
  federationTitle: 'Cada territorio es un producto digital completo',
  territoriesKicker: 'PORTALES TERRITORIALES OFICIALES',
  territoriesTitle: 'Explorar los portales autónomos',
  visitPortal: 'Abrir portal',
  pilotProjectsTitle: 'Proyectos territoriales documentados',
  viewProjectProofs: 'Expediente y pruebas',
  budgetTarget: 'Presupuesto objetivo',
  mobilizedVerified: 'Movilizado verificado',
  pilotActiveBadge: 'Piloto activo',
  marketsKicker: 'NENYO MARKETS · 12 MERCADOS ESPECIALIZADOS',
  marketsTitle: 'La economía local y panafricana en acción',
  publishOffer: 'Publicar oferta',
  allMarkets: 'Los 12 mercados',
  openMarket: 'Entrar al mercado',
  backToHub: 'Todos los 12 mercados',
  orderNow: 'Pedir ahora',
  requestQuote: 'Solicitar presupuesto',
  bookNow: 'Reservar',
  applyNow: 'Postular',
  submitAction: 'Guardar y enviar',
  savedConfirmation: 'Guardado correctamente en su espacio territorial.',
};

const AR_BASE: UiDictionary = {
  ...EN_BASE,
  liteOn: 'خفيف',
  dark: 'ليلي',
  light: 'نهاري',
  navHome: 'الرئيسية',
  navTerritories: 'الأقاليم',
  navMarket: 'الأسواق',
  navProjects: 'المشاريع',
  navObservatory: 'المرصد',
  navAccount: 'حسابي',
  heroBadge: 'HORIZONXPERT · البنية الرقمية الإفريقية',
  heroTitle: 'ربط الأقاليم. تغيير الحياة.',
  heroSubtitle:
    'المنصة الإفريقية الفيدرالية التي تمنح كل قرية وبلدية ومحافظة وعاصمة ودولة بوابتها المستقلة و12 سوقاً متخصصاً ومرصداً موثقاً.',
  searchPlaceholder: 'ابحث عن داني، لومي، مشروع، منتج…',
  exploreBtn: 'افتح البوابة',
  projectsBtn: 'المشاريع والاستثمار',
  ecosystemKicker: 'منظومة NENYO · 8 ركائز مترابطة',
  ecosystemTitle: 'بنية متكاملة من القرية إلى القارة',
  federationKicker: 'بنية فيدرالية · 4 مستويات مستقلة',
  federationTitle: 'كل إقليم منتج رقمي متكامل ومستقل',
  territoriesKicker: 'البوابات الإقليمية الرسمية',
  territoriesTitle: 'استكشف البوابات الإقليمية المستقلة',
  visitPortal: 'افتح البوابة',
  pilotProjectsTitle: 'مشاريع إقليمية موثقة',
  viewProjectProofs: 'ملف المشروع والإثباتات',
  budgetTarget: 'الميزانية المستهدفة',
  mobilizedVerified: 'المبلغ الموثق',
  pilotActiveBadge: 'نموذج نشط',
  marketsKicker: 'أسواق NENYO · 12 سوقاً متخصصاً',
  marketsTitle: 'الاقتصاد المحلي والإفريقي في الميدان',
  publishOffer: 'انشر عرضاً',
  allMarkets: 'جميع الأسواق الـ 12',
  openMarket: 'ادخل السوق',
  backToHub: 'جميع الأسواق الـ 12',
  orderNow: 'اطلب الآن',
  requestQuote: 'اطلب عرض سعر',
  bookNow: 'احجز الآن',
  applyNow: 'قدّم الآن',
  submitAction: 'تأكيد وحفظ',
  savedConfirmation: 'تم الحفظ بنجاح في مساحتك الإقليمية.',
  copyUrlBtn: 'نسخ رابط البوابة',
  urlCopied: 'تم النسخ',
};

const EE_BASE: UiDictionary = {
  ...FR_BASE,
  submitAction: 'Ɖo kpe edzi / Dzra ɖo',
  copyUrlBtn: 'Kɔpi mɔfiamea',
  urlCopied: 'Wokɔpii',
};

const KB_BASE: UiDictionary = {
  ...FR_BASE,
  submitAction: 'Ɖɩzɩ / Sɛzɩ',
  copyUrlBtn: 'Kpɛlɩ nɔmɔʊ',
  urlCopied: 'Pɩkpɛlɩwa',
};

export const UI_COPY: Record<AppLang, UiDictionary> = {
  fr: FR_BASE,
  en: EN_BASE,
  pt: PT_BASE,
  es: ES_BASE,
  ar: AR_BASE,
  ee: EE_BASE,
  kb: KB_BASE,
};

export function getLangCopy(lang: AppLang): UiDictionary {
  return UI_COPY[lang] || FR_BASE;
}
