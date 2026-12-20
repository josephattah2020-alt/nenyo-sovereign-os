import { AdministrativeUnit } from '../types/nenyo';

export interface VerifiedMediaSlide {
  url: string;
  fallbackUrl: string;
  title: string;
  subtitle: string;
  credit: string;
}

export interface VerifiedTerritorialStat {
  label: string;
  value: string;
  source?: string;
}

export interface VerifiedTerritorialPack {
  scopeKey: string;
  badge: string;
  headline: string;
  stats: VerifiedTerritorialStat[];
  slides: [VerifiedMediaSlide, VerifiedMediaSlide, VerifiedMediaSlide];
  flagshipSectors: string[];
}

const PACKS: Record<string, VerifiedTerritorialPack> = {
  togo: {
    scopeKey: 'togo',
    badge: 'Portail National · Togo',
    headline: 'Togo : carrefour logistique, agricole et culturel d’Afrique de l’Ouest',
    stats: [
      { label: 'Population', value: '8 095 498 hab.', source: 'RGPH-5 INSEED 2022' },
      { label: 'Femmes / Hommes', value: '51,3 % / 48,7 %', source: 'RGPH-5 INSEED 2022' },
      { label: 'Grand Lomé (DAGL)', value: '2 188 376 hab.', source: 'RGPH-5 INSEED 2022' },
      { label: 'Marchés connectés', value: '12 verticales', source: 'Écosystème NENYO' },
    ],
    slides: [
      {
        url: 'https://www.togo-port.net/wp-content/uploads/2018/02/port-autonome-lome.jpg',
        fallbackUrl: '/images/og-nenyo.jpg',
        title: 'Port Autonome de Lomé & corridors régionaux',
        subtitle: 'Hub maritime en eau profonde reliant le Togo à la sous-région ouest-africaine.',
        credit: 'Port Autonome de Lomé',
      },
      {
        url: 'https://atop.tg/assets/uploads/2023/04/Atop.tg_Le-monument-de-lindependance-un-symbole-de-liberte-pour-les-togolais-1.jpg',
        fallbackUrl: '/images/promo-tourism.jpg',
        title: 'Institutions, patrimoine & diaspora',
        subtitle: 'Monument de l’Indépendance à Lomé et rayonnement national.',
        credit: 'ATOP Togo',
      },
      {
        url: 'https://perfectdailygrind.com/wp-content/uploads/2022/12/togo-coffee-farmer.jpg',
        fallbackUrl: '/images/promo-agri.jpg',
        title: 'Filières agricoles d’exportation',
        subtitle: 'Campagne café-cacao 2026–2027 lancée le 4 septembre 2026 à Kpalimé.',
        credit: 'Perfect Daily Grind',
      },
    ],
    flagshipSectors: ['Commerce & import-export', 'Café & cacao', 'Logistique portuaire', 'Écotourisme'],
  },

  dagl: {
    scopeKey: 'dagl',
    badge: 'Métropole · Grand Lomé (DAGL)',
    headline: 'Grand Lomé : cœur commercial, portuaire et entrepreneurial',
    stats: [
      { label: 'Population DAGL', value: '2 188 376 hab.', source: 'RGPH-5 INSEED 2022' },
      { label: 'Communes urbaines', value: '13 communes', source: 'Golfe 1–7 & Agoè-Nyivé 1–6' },
      { label: 'Agoè-Nyivé 4', value: '154 431 hab.', source: 'RGPH-5 INSEED 2022' },
      { label: 'Agoè-Nyivé 5', value: '125 097 hab.', source: 'RGPH-5 INSEED 2022' },
    ],
    slides: [
      {
        url: 'https://www.togo-port.net/wp-content/uploads/2018/02/port-autonome-lome.jpg',
        fallbackUrl: '/images/og-nenyo.jpg',
        title: 'Port Autonome de Lomé & commerce B2B',
        subtitle: 'Première porte d’entrée des échanges commerciaux, conteneurs et équipements.',
        credit: 'Port Autonome de Lomé',
      },
      {
        url: 'https://upload.wikimedia.org/wikipedia/commons/e/e4/Lom%C3%A9_Grand_March%C3%A9_with_the_Cath%C3%A9drale_du_Sacr%C3%A9_Coeur_%2833592985581%29.jpg',
        fallbackUrl: '/images/danyi-marche.jpg',
        title: 'Grand Marché de Lomé (Assigamé)',
        subtitle: 'Épicentre commercial, tissus, négoce et vitalité des entrepreneuses locales.',
        credit: 'Wikimedia Commons',
      },
      {
        url: 'https://atop.tg/assets/uploads/2023/04/Atop.tg_Le-monument-de-lindependance-un-symbole-de-liberte-pour-les-togolais-1.jpg',
        fallbackUrl: '/images/promo-equipment.jpg',
        title: 'Services urbains, emploi & attractivité',
        subtitle: 'Connexions directes entre les 13 communes, artisans, PME et investisseurs.',
        credit: 'ATOP Togo',
      },
    ],
    flagshipSectors: ['Négoce & distribution', 'Logistique & transit', 'Services numériques', 'Artisanat urbain'],
  },

  danyi: {
    scopeKey: 'danyi',
    badge: 'Plateau de Danyi · Hautes Terres',
    headline: 'Préfecture de Danyi : terroir d’altitude, patrimoine et économie rurale',
    stats: [
      { label: 'Population Danyi', value: '40 240 hab.', source: 'RGPH-5 INSEED 2022' },
      { label: 'Danyi 1 / Danyi 2', value: '25 820 / 14 420', source: 'RGPH-5 INSEED 2022' },
      { label: 'Altitude (Mont Ilva)', value: '950 m', source: 'Ahlon Dénou · Plateaux' },
      { label: 'Campagne café-cacao', value: '2026–2027', source: 'Min. du Commerce Togo' },
    ],
    slides: [
      {
        url: 'https://www.collegiosantanselmo.com/wp-content/uploads/2022/06/WhatsApp-Image-2022-05-08-at-00.03.02.jpeg',
        fallbackUrl: '/images/danyi-village.jpg',
        title: 'Abbaye de l’Ascension de Danyi-Dzogbégan',
        subtitle: 'Haut lieu spirituel, patrimonial et agricole emblématique du plateau de Danyi.',
        credit: 'Collegio Sant’Anselmo',
      },
      {
        url: 'https://perfectdailygrind.com/wp-content/uploads/2022/12/togo-coffee-farmer.jpg',
        fallbackUrl: '/images/promo-agri.jpg',
        title: 'Café, cacao, miel & productions d’altitude',
        subtitle: 'Valorisation directe des producteurs, coopératives et artisans du terroir.',
        credit: 'Perfect Daily Grind',
      },
      {
        url: 'https://necvlggenujydiokngfg.supabase.co/storage/v1/object/public/nomadays-images/photos/d2eab839-b457-4713-b766-aec6ded55f6f/content/028f04ed-594b-41b2-8606-c6df2fc0d24c/f6fdbe49-ab6b-49cf-82a0-df5fbfd14ef6.jpg',
        fallbackUrl: '/images/promo-tourism.jpg',
        title: 'Nature verte, cascades & écotourisme',
        subtitle: 'Climat frais des Plateaux, sentiers de découverte et accueil communautaire.',
        credit: 'Voyage Togo',
      },
    ],
    flagshipSectors: ['Café & cacao', 'Miel & fruits', 'Écotourisme', 'Artisanat local'],
  },

  plateaux: {
    scopeKey: 'plateaux',
    badge: 'Région des Plateaux · Togo',
    headline: 'Région des Plateaux : grenier agricole et montagnes verdoyantes',
    stats: [
      { label: 'Cultures phares', value: 'Café & cacao', source: 'Filière CCFCC Togo' },
      { label: 'Campagne en cours', value: '2026–2027', source: 'Lancée à Kpalimé (4 sept. 2026)' },
      { label: 'Autres productions', value: 'Ananas, miel, gingembre', source: 'Agridigitale Togo' },
      { label: 'Pôle Danyi', value: '40 240 hab.', source: 'RGPH-5 INSEED 2022' },
    ],
    slides: [
      {
        url: 'https://perfectdailygrind.com/wp-content/uploads/2022/12/togo-coffee-farmer.jpg',
        fallbackUrl: '/images/promo-agri.jpg',
        title: 'Filières café-cacao des Plateaux',
        subtitle: 'Principale zone de production de café robusta/arabica et de cacao au Togo.',
        credit: 'Perfect Daily Grind',
      },
      {
        url: 'https://necvlggenujydiokngfg.supabase.co/storage/v1/object/public/nomadays-images/photos/d2eab839-b457-4713-b766-aec6ded55f6f/content/028f04ed-594b-41b2-8606-c6df2fc0d24c/f6fdbe49-ab6b-49cf-82a0-df5fbfd14ef6.jpg',
        fallbackUrl: '/images/promo-tourism.jpg',
        title: 'Cascades de Womé & montagnes de Kpalimé',
        subtitle: 'Destinations naturelles majeures pour les visiteurs nationaux et internationaux.',
        credit: 'Voyage Togo',
      },
      {
        url: 'https://www.collegiosantanselmo.com/wp-content/uploads/2022/06/WhatsApp-Image-2022-05-08-at-00.03.02.jpeg',
        fallbackUrl: '/images/danyi-marche.jpg',
        title: 'Patrimoine & villages des hauts plateaux',
        subtitle: 'Lien direct entre producteurs ruraux, diaspora et marchés régionaux.',
        credit: 'Collegio Sant’Anselmo',
      },
    ],
    flagshipSectors: ['Café & cacao', 'Fruits tropicaux', 'Écotourisme', 'Transformation locale'],
  },

  kara: {
    scopeKey: 'kara',
    badge: 'Région de la Kara · Togo',
    headline: 'Région de la Kara : patrimoine mondial UNESCO et savoir-faire ancestral',
    stats: [
      { label: 'Site emblématique', value: 'Koutammakou', source: 'Patrimoine UNESCO' },
      { label: 'Architecture', value: 'Habitats Takienta', source: 'Wikimedia Commons' },
      { label: 'Atouts clés', value: 'Culture & artisanat', source: 'Nord Togo' },
      { label: 'Marchés connectés', value: '12 verticales', source: 'Écosystème NENYO' },
    ],
    slides: [
      {
        url: 'https://upload.wikimedia.org/wikipedia/commons/6/65/Togo_Taberma_house_02.jpg',
        fallbackUrl: '/images/danyi-village.jpg',
        title: 'Koutammakou, paysage des Batammariba',
        subtitle: 'Architecture de terre classée au patrimoine mondial de l’UNESCO.',
        credit: 'Wikimedia Commons',
      },
      {
        url: '/images/danyi-marche.jpg',
        fallbackUrl: '/images/danyi-marche.jpg',
        title: 'Marchés locaux & circuits de proximité',
        subtitle: 'Artisanat, agriculture vivrière et commerce régional connectés.',
        credit: 'NENYO Editorial',
      },
      {
        url: '/images/promo-tourism.jpg',
        fallbackUrl: '/images/promo-tourism.jpg',
        title: 'Tourisme culturel & hospitalité',
        subtitle: 'Valorisation des guides locaux, hébergements et événements traditionnels.',
        credit: 'NENYO Editorial',
      },
    ],
    flagshipSectors: ['Tourisme culturel', 'Artisanat', 'Élevage & vivrier', 'Commerce régional'],
  },

  default_local: {
    scopeKey: 'default_local',
    badge: 'Écosystème territorial connecté',
    headline: 'Vie locale, produits du terroir et services de proximité',
    stats: [
      { label: 'Place de marché', value: 'Products & Agri', source: 'NENYO' },
      { label: 'Outils vendeurs', value: 'Assistant IA', source: 'Fiches FR/EN' },
      { label: 'Verticales', value: '12 marchés', source: 'Écosystème NENYO' },
      { label: 'Accès mobile', value: 'Léger & PWA', source: 'Android / iOS' },
    ],
    slides: [
      {
        url: '/images/danyi-village.jpg',
        fallbackUrl: '/images/danyi-village.jpg',
        title: 'Rayonnement du territoire et vie locale',
        subtitle: 'Un portail moderne pour les habitants, la diaspora et les visiteurs.',
        credit: 'NENYO Editorial',
      },
      {
        url: '/images/danyi-marche.jpg',
        fallbackUrl: '/images/danyi-marche.jpg',
        title: 'Place de marché locale & artisans',
        subtitle: 'Publiez et vendez vos produits facilement au-delà de votre localité.',
        credit: 'NENYO Editorial',
      },
      {
        url: '/images/promo-agri.jpg',
        fallbackUrl: '/images/promo-agri.jpg',
        title: 'Récoltes & circuits courts',
        subtitle: 'Mise en relation directe entre producteurs, coopératives et acheteurs.',
        credit: 'NENYO Editorial',
      },
    ],
    flagshipSectors: ['Produits locaux', 'Agriculture', 'Services', 'Tourisme'],
  },
};

export function getVerifiedPackForUnit(unit: AdministrativeUnit): VerifiedTerritorialPack {
  const key = `${unit.id} ${unit.slug || ''} ${unit.name}`.toLowerCase();
  if (key.includes('danyi') || key.includes('atigba') || key.includes('dzogbegan') || key.includes('wetrope') || key.includes('yikpa')) {
    return PACKS.danyi;
  }
  if (key.includes('dagl') || key.includes('golfe') || key.includes('agoe') || key.includes('lome') || key.includes('lomé')) {
    return PACKS.dagl;
  }
  if (key.includes('plateaux') || key.includes('kpalime') || key.includes('kpalimé') || key.includes('kloto') || key.includes('agou')) {
    return PACKS.plateaux;
  }
  if (key.includes('kara') || key.includes('koutammakou') || key.includes('kozah')) {
    return PACKS.kara;
  }
  if (unit.levelCode === 'country' && (key.includes('togo') || unit.countryIso2 === 'TG')) {
    return PACKS.togo;
  }
  if (unit.levelCode === 'continent' || unit.levelCode === 'subregion') {
    return {
      ...PACKS.togo,
      scopeKey: 'macro',
      badge: `Portail ${unit.levelLabel}`,
      headline: `${unit.name} : territoires connectés et commerce africain`,
    };
  }
  return PACKS.default_local;
}
