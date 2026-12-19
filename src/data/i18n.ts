import { LangCode, ModuleKey, RbacRole } from '../types/nenyo';

export const LANGUAGES: { code: LangCode; label: string; native: string }[] = [
  { code: 'fr', label: 'Français', native: 'Français' },
  { code: 'en', label: 'English', native: 'English' },
  { code: 'ee', label: 'Éwé', native: 'Eʋegbe' },
  { code: 'kbp', label: 'Kabyè', native: 'Kabɩyɛ' },
  { code: 'bm', label: 'Bambara', native: 'Bamanankan' },
];

export const ROLE_LABELS: Record<RbacRole, { label: string; tier: string }> = {
  citizen: { label: 'Citoyen Local', tier: 'Base' },
  diaspora: { label: 'Membre Diaspora', tier: 'Contributeur' },
  mayor: { label: 'Maire de Commune', tier: 'Collectivité' },
  prefect: { label: 'Préfet / Gouverneur', tier: 'État' },
  canton_chief: { label: 'Chef de Canton / Traditionnel', tier: 'Territoire' },
  ngo: { label: 'ONG / Association', tier: 'Opérateur' },
  donor: { label: 'Bailleur / Investisseur', tier: 'Institution' },
  entrepreneur: { label: 'Entrepreneur Local', tier: 'Économie' },
  artisan: { label: 'Artisan / Prestataire', tier: 'Économie' },
  minister: { label: 'Ministre / Cabinet', tier: 'Souverain' },
  deputy: { label: 'Député / Élu National', tier: 'Souverain' },
  mediator: { label: 'Médiateur Communautaire', tier: 'Gouvernance' },
  auditor: { label: 'Auditeur Proof-of-Impact', tier: 'Contrôle' },
  super_admin: { label: 'Architecte Souverain', tier: 'Système' },
};

export const UX_LEVEL_INFO: Record<1 | 2 | 3 | 4, { title: string; subtitle: string }> = {
  1: { title: 'N1 Rural Vocal', subtitle: 'Pictogrammes + Voix + USSD' },
  2: { title: 'N2 Standard', subtitle: 'Citoyen & Diaspora' },
  3: { title: 'N3 Pro', subtitle: 'Collectivités & ONG' },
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
    tagline: 'Connecter les territoires. Transformer les vies.',
    offlineReady: 'Mode Hors-Ligne IndexedDB',
    onlineLive: 'Nœud Souverain V2.0',
    nav: {
      dashboard: 'Cockpit',
      crowdfunding: 'Projets & Merkle',
      wallet: 'Wallet & Mobile Money',
      sig_reports: 'SIG Satellite & IoT',
      egov: 'E-Gov & Vote',
      community_finance: 'Tontine & Crédit',
      observatory_ai: 'Observatoire & IA',
      culture_media: 'Radio, Mémoire & Clans',
      directories: 'Annuaires & EQUIPMALL',
      identity: 'DID, Passkeys & RBAC',
      replicator: 'Replicator & Cloud',
    },
    rural: {
      welcome: 'Bienvenue sur nenyo — Appuyez sur une grande icône ou écoutez la voix.',
      speakHint: 'Écouter le guide vocal',
      btnFund: 'Aider un projet du village',
      btnReport: 'Signaler un problème (Route, Eau, Sécurité)',
      btnWallet: 'Mon Argent Mobile (Tmoney / Flooz / Orange)',
      btnWaterEnergy: 'Eau & Solaire du Village',
      btnUssd: 'Menu Téléphone sans Internet (*855#)',
      btnDirectory: 'Trouver un service ou un artisan',
    },
    ctaContribute: 'Contribuer (Escrow)',
    ctaReport: 'Carte Satellite & Alertes',
    ctaVerify: 'Vérifier Merkle',
  },
  en: {
    tagline: 'Connecting territories. Transforming lives.',
    offlineReady: 'IndexedDB Offline Mode',
    onlineLive: 'Sovereign Node V2.0',
    nav: {
      dashboard: 'Overview',
      crowdfunding: 'Projects & Merkle',
      wallet: 'Wallet & Mobile Money',
      sig_reports: 'Satellite GIS & IoT',
      egov: 'E-Gov & Voting',
      community_finance: 'Tontine & Credit',
      observatory_ai: 'Observatory & AI',
      culture_media: 'Radio & Heritage',
      directories: 'Directories & EQUIPMALL',
      identity: 'DID, Passkeys & RBAC',
      replicator: 'Replicator & Cloud',
    },
    rural: {
      welcome: 'Welcome to nenyo — Tap a large icon or listen to voice guidance.',
      speakHint: 'Play voice guide',
      btnFund: 'Support a village project',
      btnReport: 'Report an issue (Road, Water, Safety)',
      btnWallet: 'My Mobile Money Wallet',
      btnWaterEnergy: 'Village Water & Solar',
      btnUssd: 'Offline Phone Menu (*855#)',
      btnDirectory: 'Find a public service or artisan',
    },
    ctaContribute: 'Contribute (Escrow)',
    ctaReport: 'Satellite Map & Alerts',
    ctaVerify: 'Verify Merkle',
  },
  ee: {
    tagline: 'Míekpe anyigbawo ɖo. Míetrɔ agbenɔnɔ.',
    offlineReady: 'Internet meli o (IndexedDB)',
    onlineLive: 'NENYO V2.0 le dɔ wɔm',
    nav: {
      dashboard: 'Gɔmedzedze',
      crowdfunding: 'Dɔwɔwɔ & Ðaseɖiɖi',
      wallet: 'Ga & Mobile Money',
      sig_reports: 'Anyigba & IoT',
      egov: 'Dziɖuɖu & Akɔdada',
      community_finance: 'Susu & Fexɔxɔ',
      observatory_ai: 'Nunya & IA',
      culture_media: 'Radio & Dzidzime',
      directories: 'Amewo & EQUIPMALL',
      identity: 'DID & Passkeys',
      replicator: 'Dukɔ Bubuwo',
    },
    rural: {
      welcome: 'Woezɔ ɖe nenyo dzi — Zi dzesi gã aɖe dzi alo ɖo to gbe la.',
      speakHint: 'Ðo to gbe la',
      btnFund: 'Kpe ɖe kɔƒea ƒe dɔ ŋu',
      btnReport: 'Gblɔ kuxi aɖe (Mɔ, Tsi, Dedienɔnɔ)',
      btnWallet: 'Nye Mobile Money (Tmoney / Flooz)',
      btnWaterEnergy: 'Tsi & Ɣe ƒe ŋusẽ',
      btnUssd: 'Kaƒomɔ internet manɔmee (*855#)',
      btnDirectory: 'Di dɔwɔla alo dɔwɔƒe',
    },
    ctaContribute: 'Kpe asi ɖe eŋu',
    ctaReport: 'Kpɔ Anyigba',
    ctaVerify: 'Kpɔ Merkle',
  },
  kbp: {
    tagline: 'Ɖɩkpɛndɩ ajɛya. Ɖɩlɛɣzɩ wezuu.',
    offlineReady: 'Internet fɛyɩ (IndexedDB)',
    onlineLive: 'NENYO V2.0 lakɩ tʋmɩyɛ',
    nav: {
      dashboard: 'Kacalaɣ',
      crowdfunding: 'Tʋma & Takayɩsɩ',
      wallet: 'Liidiye & Mobile Money',
      sig_reports: 'Tɛtʋ & IoT',
      egov: 'Kewiyaɣ & Lɩzʋʋ',
      community_finance: 'Tontine & Liidiye',
      observatory_ai: 'Lɔŋ & IA',
      culture_media: 'Radio & Kɩbɩnjaazɩ',
      directories: 'Ñɩnʋʋ & EQUIPMALL',
      identity: 'DID & Passkeys',
      replicator: 'Ajɛya lɛɛna',
    },
    rural: {
      welcome: 'Ŋwɛɛ nɛ ɖeu nenyo yɔɔ — Maɣ kɩlɛmʋʋ sɔsɔʋ yɔɔ.',
      speakHint: 'Nɩɩ nɔɔ',
      btnFund: 'Sɩnɩ haɖaa tʋmɩyɛ',
      btnReport: 'Heɣ kʋñɔŋ (Habɩyɛ, Lɩm)',
      btnWallet: 'Man-liidiye (Tmoney / Flooz)',
      btnWaterEnergy: 'Lɩm nɛ wɩsɩ',
      btnUssd: 'Kaŋgalafʋ (*855#)',
      btnDirectory: 'Ñɩnɩ tʋmɩyɛ laɖʋ',
    },
    ctaContribute: 'Sɩnɩ',
    ctaReport: 'Tɛtʋ & Kʋñɔŋ',
    ctaVerify: 'Cɔnɩ Merkle',
  },
  bm: {
    tagline: 'Ka duguw ni jamana siri ɲɔgɔn na. Ka ɲɛnamaya yɛlɛma.',
    offlineReady: 'Ɛntɛrinɛti tɛ yen (IndexedDB)',
    onlineLive: 'NENYO V2.0 bɛ baara la',
    nav: {
      dashboard: 'Daminɛ',
      crowdfunding: 'Baaraw & Seereya',
      wallet: 'Wari & Mobile Money',
      sig_reports: 'Dugukolo & IoT',
      egov: 'Fanga & Kalata',
      community_finance: 'Tontine & Jurudon',
      observatory_ai: 'Hakili & IA',
      culture_media: 'Arajo & Tariku',
      directories: 'Mɔgɔw & EQUIPMALL',
      identity: 'DID & Passkeys',
      replicator: 'Jamana Wɛrɛw',
    },
    rural: {
      welcome: 'Aw bisimila nenyo kan — I bolo digi ja belebele kan walima ka kumakan lamɛn.',
      speakHint: 'Kumakan lamɛn',
      btnFund: 'Ka dugu baara dɛmɛ',
      btnReport: 'Ka gɛlɛya fɔ (Sira, Ji, Lakanani)',
      btnWallet: 'N ka Mobile Money (Orange / Moov / Wave)',
      btnWaterEnergy: 'Ji ni Tile fanga',
      btnUssd: 'Telefɔni menu (*855#)',
      btnDirectory: 'Ka baarakɛla ɲini',
    },
    ctaContribute: 'Dɛmɛ don',
    ctaReport: 'Dugukolo lajɛ',
    ctaVerify: 'Merkle lajɛ',
  },
};
