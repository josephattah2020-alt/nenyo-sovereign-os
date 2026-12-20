export interface DirectoryEntry {
  id: string;
  name: string;
  category: 'diaspora' | 'entreprise' | 'service_public' | 'cooperative' | 'transporteur';
  roleOrSector: string;
  territory: string;
  city: string;
  skillsOrOffers: string;
  verified: boolean;
}

export interface VillageChallenge {
  id: string;
  territory: string;
  points: number;
  transparencyRate: number;
  activeProjects: number;
  badges: string[];
}

export interface RadioProgramSlot {
  id: string;
  day: string;
  time: string;
  title: string;
  host: string;
  territory: string;
  theme: string;
}

export interface CulturalHighlight {
  id: string;
  title: string;
  origin: string;
  summary: string;
  category: 'Patrimoine' | 'Proverbe' | 'Artisanat' | 'Gastronomie';
}

export const DIRECTORY_SEED: DirectoryEntry[] = [
  {
    id: 'dir-1',
    name: 'Coopérative Café-Cacao des Plateaux',
    category: 'cooperative',
    roleOrSector: 'Café robusta & cacao séché',
    territory: 'Préfecture de Danyi',
    city: 'Danyi-Apéyémé',
    skillsOrOffers: 'Lots exportables, torréfaction artisanale, conditionnement 25 kg',
    verified: true,
  },
  {
    id: 'dir-2',
    name: 'Association Jeunes & Développement Atigba',
    category: 'service_public',
    roleOrSector: 'Éducation & infrastructures locales',
    territory: 'Canton d’Atigba',
    city: 'Atigba',
    skillsOrOffers: 'Forages, entretien scolaire, mobilisation diaspora',
    verified: true,
  },
  {
    id: 'dir-3',
    name: 'Rucher Communautaire du Plateau',
    category: 'entreprise',
    roleOrSector: 'Miel naturel & produits de la ruche',
    territory: 'Préfecture de Danyi',
    city: 'Danyi-Dzogbégan',
    skillsOrOffers: 'Miel brut 500 ml / 1 L, propolis, formation apicole',
    verified: true,
  },
  {
    id: 'dir-4',
    name: 'Collectif Transit Golfe–Plateaux',
    category: 'transporteur',
    roleOrSector: 'Transport de marchandises & colis',
    territory: 'DAGL / Grand Lomé',
    city: 'Lomé (Agoè-Nyivé)',
    skillsOrOffers: 'Navettes hebdomadaires Lomé ↔ Kpalimé ↔ Danyi, suivi colis',
    verified: false,
  },
  {
    id: 'dir-5',
    name: 'Réseau Ingénieurs Diaspora Togo',
    category: 'diaspora',
    roleOrSector: 'Solaire, eau potable & numérique',
    territory: 'Diaspora Internationale',
    city: 'Paris / Bruxelles / Montréal',
    skillsOrOffers: 'Audit technique, financement participatif, mentorat jeunes',
    verified: false,
  },
  {
    id: 'dir-6',
    name: 'Centre de Santé Communautaire (Modèle)',
    category: 'service_public',
    roleOrSector: 'Soins primaires & maternité',
    territory: 'Préfecture de Danyi',
    city: 'Danyi-Elavanyo',
    skillsOrOffers: 'Consultations, vaccination, rendez-vous de proximité',
    verified: false,
  },
  {
    id: 'dir-7',
    name: 'Atelier Tissage & Kente du Kloto',
    category: 'entreprise',
    roleOrSector: 'Artisanat textile & pagnes',
    territory: 'Région des Plateaux',
    city: 'Kpalimé',
    skillsOrOffers: 'Pagnes tissés main, commandes sur mesure pour cérémonies',
    verified: true,
  },
  {
    id: 'dir-8',
    name: 'Diaspora Santé & Équipement',
    category: 'diaspora',
    roleOrSector: 'Médecins & pharmaciens expatriés',
    territory: 'Diaspora Internationale',
    city: 'Berlin / Londres',
    skillsOrOffers: 'Collecte matériel médical, télé-conseil communautaire',
    verified: false,
  },
];

export const VILLAGE_CHALLENGES_SEED: VillageChallenge[] = [
  {
    id: 'vc-1',
    territory: 'Danyi 1 (Apéyémé / Atigba)',
    points: 920,
    transparencyRate: 94,
    activeProjects: 6,
    badges: ['Champion Transparence', 'Ambassadeur Actif'],
  },
  {
    id: 'vc-2',
    territory: 'Grand Lomé (DAGL)',
    points: 870,
    transparencyRate: 91,
    activeProjects: 12,
    badges: ['Pôle Marchand', 'Communauté Engagée'],
  },
  {
    id: 'vc-3',
    territory: 'Danyi 2 (Dzogbégan / Kakpa)',
    points: 790,
    transparencyRate: 89,
    activeProjects: 4,
    badges: ['Terroir d’Excellence', 'Premier Soutien'],
  },
  {
    id: 'vc-4',
    territory: 'Région de la Kara (Koutammakou)',
    points: 745,
    transparencyRate: 88,
    activeProjects: 5,
    badges: ['Patrimoine UNESCO'],
  },
];

export const RADIO_SCHEDULE_SEED: RadioProgramSlot[] = [
  {
    id: 'rad-1',
    day: 'Lundi',
    time: '07:30 – 08:30',
    title: 'Journal des Villages & Météo des Plateaux',
    host: 'Rédaction communautaire',
    territory: 'Danyi 1 & Danyi 2',
    theme: 'Vie locale',
  },
  {
    id: 'rad-2',
    day: 'Mercredi',
    time: '18:00 – 19:00',
    title: 'Prix du Café, du Cacao & Astuces Agri',
    host: 'Coopératives locales',
    territory: 'Région des Plateaux',
    theme: 'Agriculture',
  },
  {
    id: 'rad-3',
    day: 'Vendredi',
    time: '20:00 – 21:00',
    title: 'Parole à la Diaspora : Projets & Retours',
    host: 'Invités internationaux',
    territory: 'Lomé & Diaspora',
    theme: 'Diaspora',
  },
  {
    id: 'rad-4',
    day: 'Dimanche',
    time: '15:00 – 16:30',
    title: 'Mémoire, Contes & Chants du Terroir',
    host: 'Anciens & jeunesse',
    territory: 'Cantons de Danyi',
    theme: 'Culture',
  },
];

export const CULTURAL_HIGHLIGHTS_SEED: CulturalHighlight[] = [
  {
    id: 'cul-1',
    title: 'L’esprit d’entraide communautaire',
    origin: 'Hautes Terres de Danyi',
    summary: 'La construction d’une école ou d’un point d’eau réunit traditionnellement résidents, chefferies et diaspora autour d’un objectif commun.',
    category: 'Patrimoine',
  },
  {
    id: 'cul-2',
    title: '« Une seule main ne peut attacher un fagot »',
    origin: 'Sagesse locale (Afrique de l’Ouest)',
    summary: 'C’est l’union des villages, producteurs et membres de la diaspora qui permet de transformer durablement un territoire.',
    category: 'Proverbe',
  },
  {
    id: 'cul-3',
    title: 'Tissage traditionnel & savoir-faire textile',
    origin: 'Région des Plateaux & Togo',
    summary: 'Les motifs et couleurs racontent l’histoire familiale et les grandes célébrations communautaires.',
    category: 'Artisanat',
  },
];
