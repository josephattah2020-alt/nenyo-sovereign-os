import { LangCode, ModuleKey, RbacRole } from '../types/nenyo';

export const LANGUAGES: { code: LangCode; label: string; native: string }[] = [
  { code: 'fr', label: 'Français', native: 'Français' },
  { code: 'en', label: 'English', native: 'English' },
  { code: 'ee', label: 'Éwé', native: 'Eʋegbe' },
  { code: 'kbp', label: 'Kabyè', native: 'Kabɩyɛ' },
  { code: 'bm', label: 'Bambara', native: 'Bamanankan' },
];

export const ROLE_LABELS: Record<RbacRole, { label: string; tier: string; defaultScope: string }> = {
  citizen: { label: 'Citoyen Local', tier: 'Base', defaultScope: 'af.wa.tg.plateaux.danyi.danyi_1.atigba' },
  diaspora: { label: 'Membre Diaspora', tier: 'Contributeur', defaultScope: 'af.wa.tg.plateaux.danyi' },
  village_ambassador: { label: 'Ambassadeur de Village', tier: 'Terrain', defaultScope: 'af.wa.tg.plateaux.danyi.danyi_2.elavagnon.wetrope' },
  canton_chief: { label: 'Chef de Canton / Traditionnel', tier: 'Territoire', defaultScope: 'af.wa.tg.plateaux.danyi.danyi_1.atigba' },
  mayor: { label: 'Maire de Commune (Danyi 1 / 2)', tier: 'Collectivité', defaultScope: 'af.wa.tg.plateaux.danyi.danyi_1' },
  prefect: { label: 'Préfet de Danyi / Gouverneur', tier: 'État', defaultScope: 'af.wa.tg.plateaux.danyi' },
  ngo: { label: 'ONG / Association', tier: 'Opérateur', defaultScope: 'af.wa.tg.plateaux.danyi' },
  donor: { label: 'Bailleur / Investisseur', tier: 'Institution', defaultScope: 'af.wa.tg.plateaux' },
  entrepreneur: { label: 'Vendeur / Coopérative B2B', tier: 'Économie', defaultScope: 'af.wa.tg.plateaux.danyi' },
  artisan: { label: 'Artisan / Prestataire', tier: 'Économie', defaultScope: 'af.wa.tg.plateaux.danyi.danyi_2.ahlon' },
  transporter: { label: 'Transporteur / Logistique', tier: 'Logistique', defaultScope: 'af.wa.tg.plateaux' },
  tourist: { label: 'Touriste / Visiteur', tier: 'Découverte', defaultScope: 'af.wa.tg.plateaux.danyi' },
  researcher: { label: 'Chercheur / Université de Lomé', tier: 'Académique', defaultScope: 'af.wa.tg' },
  minister: { label: 'Ministre / Cabinet', tier: 'Souverain', defaultScope: 'af.wa.tg' },
  deputy: { label: 'Député / Élu National', tier: 'Souverain', defaultScope: 'af.wa.tg.plateaux' },
  mediator: { label: 'Médiateur Communautaire', tier: 'Gouvernance', defaultScope: 'af.wa.tg.plateaux.danyi' },
  auditor: { label: 'Auditeur Proof-of-Impact', tier: 'Contrôle', defaultScope: 'af.wa.tg.plateaux.danyi' },
  super_admin: { label: 'Architecte Souverain (Super Admin)', tier: 'Système', defaultScope: 'af' },
};

export const UX_LEVEL_INFO: Record<1 | 2 | 3 | 4, { title: string; subtitle: string }> = {
  1: { title: 'N1 Rural Vocal', subtitle: 'Pictogrammes + Voix + USSD' },
  2: { title: 'N2 Standard', subtitle: 'Citoyen & Diaspora' },
  3: { title: 'N3 Pro', subtitle: 'Collectivités, B2B & ONG' },
  4: { title: 'N4 Souverain', subtitle: 'Décideurs, IA & Replicator' },
};

type Dict = {
  tagline: string;
  offlineReady: string;
  onlineLive: string;
  nav: Record<ModuleKey, string>;
  rural: {
    welcome: string;
    speakHint: string;
    btnFund: string;
    btnReport: string;
    btnWallet: string;
    btnWaterEnergy: string;
    btnUssd: string;
    btnDirectory: string;
  };
  ctaContribute: string;
  ctaReport: string;
  ctaVerify: string;
};

export const I18N: Record<LangCode, Dict> = {
  fr: {
    tagline: 'Préfecture de Danyi → Plateaux → Togo → Afrique.',
    offlineReady: 'Hors-Ligne IndexedDB',
    onlineLive: 'NENYO V3.0 Danyi-First',
    nav: {
      dashboard: 'Danyi & Territoires',
      crowdfunding: 'Projets & 3-Nœuds',
      wallet: 'Wallet & Escrow',
      marketplace: 'Marché B2B & Logistique',
      sig_reports: 'SIG Satellite & IoT',
      egov: 'E-Gov & Vote',
      community_finance: 'Tontine & Trust Score',
      observatory_ai: 'Yield Oracle & IA',
      culture_media: 'Radio, Clans & Défis',
      directories: 'Annuaires & Services',
      identity: 'DID, CNPD & RBAC',
      replicator: 'Replicator & Cellules',
    },
    rural: {
      welcome: 'Bienvenue sur NENYO Danyi — Appuyez sur une grande icône ou écoutez la voix.',
      speakHint: 'Écouter le guide vocal',
      btnFund: 'Aider un projet de Danyi',
      btnReport: 'Signaler un problème (Route, Eau, Sécurité)',
      btnWallet: 'Mon Argent Mobile (Mixx / Moov / Orange)',
      btnWaterEnergy: 'Eau & Solaire du Village',
      btnUssd: 'Menu Téléphone sans Internet (*855#)',
      btnDirectory: 'Marché, Artisans & Services',
    },
    ctaContribute: 'Contribuer (Escrow)',
    ctaReport: 'Carte Satellite & Alertes',
    ctaVerify: 'Vérifier 3-Nœuds',
  },
  en: {
    tagline: 'Danyi Prefecture → Plateaux → Togo → Africa.',
    offlineReady: 'IndexedDB Offline',
    onlineLive: 'NENYO V3.0 Danyi-First',
    nav: {
      dashboard: 'Danyi & Territories',
      crowdfunding: 'Projects & 3-Nodes',
      wallet: 'Wallet & Escrow',
      marketplace: 'B2B Market & Logistics',
      sig_reports: 'Satellite GIS & IoT',
      egov: 'E-Gov & Voting',
      community_finance: 'Tontine & Trust Score',
      observatory_ai: 'Yield Oracle & AI',
      culture_media: 'Radio & Challenges',
      directories: 'Directories',
      identity: 'DID, CNPD & RBAC',
      replicator: 'Replicator & Cells',
    },
    rural: {
      welcome: 'Welcome to NENYO Danyi — Tap a large icon or listen to voice guidance.',
      speakHint: 'Play voice guide',
      btnFund: 'Support a village project',
      btnReport: 'Report an issue (Road, Water, Safety)',
      btnWallet: 'My Mobile Money Wallet',
      btnWaterEnergy: 'Village Water & Solar',
      btnUssd: 'Offline Phone Menu (*855#)',
      btnDirectory: 'Market, Artisans & Services',
    },
    ctaContribute: 'Contribute (Escrow)',
    ctaReport: 'Satellite Map & Alerts',
    ctaVerify: 'Verify 3-Nodes',
  },
  ee: {
    tagline: 'Danyi → Plateaux → Togo → Afrika.',
    offlineReady: 'Internet meli o (IndexedDB)',
    onlineLive: 'NENYO V3.0 Danyi',
    nav: {
      dashboard: 'Danyi & Anyigbawo',
      crowdfunding: 'Dɔwɔwɔ & Ðaseɖiɖi',
      wallet: 'Ga & Escrow',
      marketplace: 'Asi B2B & Agbɔsɔsɔ',
      sig_reports: 'Anyigba & IoT',
      egov: 'Dziɖuɖu & Akɔdada',
      community_finance: 'Susu & Trust Score',
      observatory_ai: 'Yield Oracle & IA',
      culture_media: 'Radio & Dzidzime',
      directories: 'Amewo & Dɔwɔƒewo',
      identity: 'DID, CNPD & RBAC',
      replicator: 'Dukɔ Bubuwo',
    },
    rural: {
      welcome: 'Woezɔ ɖe NENYO Danyi dzi — Zi dzesi gã aɖe dzi alo ɖo to gbe la.',
      speakHint: 'Ðo to gbe la',
      btnFund: 'Kpe ɖe kɔƒea ƒe dɔ ŋu',
      btnReport: 'Gblɔ kuxi aɖe (Mɔ, Tsi, Dedienɔnɔ)',
      btnWallet: 'Nye Mobile Money (Mixx / Moov)',
      btnWaterEnergy: 'Tsi & Ɣe ƒe ŋusẽ',
      btnUssd: 'Kaƒomɔ internet manɔmee (*855#)',
      btnDirectory: 'Asi & Dɔwɔlawo',
    },
    ctaContribute: 'Kpe asi ɖe eŋu',
    ctaReport: 'Kpɔ Anyigba',
    ctaVerify: 'Kpɔ Ðaseɖiɖi',
  },
  kbp: {
    tagline: 'Danyi → Plateaux → Togo → Afrika.',
    offlineReady: 'Internet fɛyɩ (IndexedDB)',
    onlineLive: 'NENYO V3.0 Danyi',
    nav: {
      dashboard: 'Danyi & Tɛtʋ',
      crowdfunding: 'Tʋma & Takayɩsɩ',
      wallet: 'Liidiye & Escrow',
      marketplace: 'Kɩyakʋ B2B',
      sig_reports: 'Tɛtʋ & IoT',
      egov: 'Kewiyaɣ & Lɩzʋʋ',
      community_finance: 'Tontine & Trust Score',
      observatory_ai: 'Yield Oracle & IA',
      culture_media: 'Radio & Kɩbɩnjaazɩ',
      directories: 'Ñɩnʋʋ',
      identity: 'DID & CNPD',
      replicator: 'Ajɛya lɛɛna',
    },
    rural: {
      welcome: 'Ŋwɛɛ nɛ ɖeu NENYO Danyi yɔɔ — Maɣ kɩlɛmʋʋ sɔsɔʋ yɔɔ.',
      speakHint: 'Nɩɩ nɔɔ',
      btnFund: 'Sɩnɩ haɖaa tʋmɩyɛ',
      btnReport: 'Heɣ kʋñɔŋ (Habɩyɛ, Lɩm)',
      btnWallet: 'Man-liidiye (Mixx / Moov)',
      btnWaterEnergy: 'Lɩm nɛ wɩsɩ',
      btnUssd: 'Kaŋgalafʋ (*855#)',
      btnDirectory: 'Kɩyakʋ & Tʋmɩyɛ',
    },
    ctaContribute: 'Sɩnɩ',
    ctaReport: 'Tɛtʋ & Kʋñɔŋ',
    ctaVerify: 'Cɔnɩ Merkle',
  },
  bm: {
    tagline: 'Danyi → Plateaux → Togo → Mali → Afrika.',
    offlineReady: 'Ɛntɛrinɛti tɛ yen (IndexedDB)',
    onlineLive: 'NENYO V3.0',
    nav: {
      dashboard: 'Danyi & Duguw',
      crowdfunding: 'Baaraw & Seereya',
      wallet: 'Wari & Escrow',
      marketplace: 'Sugu B2B & Taa',
      sig_reports: 'Dugukolo & IoT',
      egov: 'Fanga & Kalata',
      community_finance: 'Tontine & Trust Score',
      observatory_ai: 'Yield Oracle & IA',
      culture_media: 'Arajo & Tariku',
      directories: 'Mɔgɔw',
      identity: 'DID & CNPD',
      replicator: 'Jamana Wɛrɛw',
    },
    rural: {
      welcome: 'Aw bisimila NENYO kan — I bolo digi ja belebele kan walima ka kumakan lamɛn.',
      speakHint: 'Kumakan lamɛn',
      btnFund: 'Ka dugu baara dɛmɛ',
      btnReport: 'Ka gɛlɛya fɔ (Sira, Ji, Lakanani)',
      btnWallet: 'N ka Mobile Money (Orange / Moov / Wave)',
      btnWaterEnergy: 'Ji ni Tile fanga',
      btnUssd: 'Telefɔni menu (*855#)',
      btnDirectory: 'Sugu ni baarakɛlaw',
    },
    ctaContribute: 'Dɛmɛ don',
    ctaReport: 'Dugukolo lajɛ',
    ctaVerify: 'Seereya lajɛ',
  },
};
