// NENYO V12.0 — Moteur de Vitrines Territoriales Premium Préconfigurées (Par Niveau)
// Tout contenu est 100 % modifiable, ajoutable et supprimable depuis l'espace d'administration de chaque vitrine.

import { AdministrativeUnit } from '../types/nenyo';


export function formatDeTerritory(rawName: string): string {
  const n = rawName.trim();
  const lower = n.toLowerCase();
  if (lower.startsWith('préfecture ') || lower.startsWith('prefecture ') || lower.startsWith('commune ') || lower.startsWith('région ') || lower.startsWith('region ') || lower.startsWith('sous-région ') || lower.startsWith('sous-region ') || lower.startsWith('république ') || lower.startsWith('republique ')) {
    return `de la ${n}`;
  }
  if (lower.startsWith('canton ') || lower.startsWith('district ') || lower.startsWith('village ') || lower.startsWith('quartier ')) {
    return `du ${n}`;
  }
  if (lower.startsWith('afrique')) {
    return `d’${n}`;
  }
  if (lower === 'togo') {
    return `du ${n}`;
  }
  if (/^[aeiouéèêàâîïôùû]/i.test(n)) {
    return `d’${n}`;
  }
  return `de ${n}`;
}

export function formatDepuisTerritory(rawName: string): string {
  const n = rawName.trim();
  const lower = n.toLowerCase();
  if (lower.startsWith('préfecture ') || lower.startsWith('prefecture ') || lower.startsWith('commune ') || lower.startsWith('région ') || lower.startsWith('region ') || lower.startsWith('sous-région ') || lower.startsWith('sous-region ') || lower.startsWith('république ') || lower.startsWith('republique ')) {
    return `depuis la ${n}`;
  }
  if (lower.startsWith('canton ') || lower.startsWith('district ') || lower.startsWith('village ') || lower.startsWith('quartier ')) {
    return `depuis le ${n}`;
  }
  if (lower.startsWith('afrique')) {
    return `depuis l’${n}`;
  }
  if (lower === 'togo') {
    return `depuis le ${n}`;
  }
  return `depuis ${n}`;
}

export interface ShowcaseKpi {
  id: string;
  label: string;
  value: string;
  note: string;
}

export interface ShowcaseNewsItem {
  id: string;
  category: string;
  title: string;
  date: string;
  summary: string;
}

export interface ShowcaseServiceItem {
  id: string;
  title: string;
  schedule: string;
  channel: string;
  description: string;
}

export interface ShowcaseActorItem {
  id: string;
  type: string;
  name: string;
  specialty: string;
  verified: boolean;
}

export interface ShowcaseEventItem {
  id: string;
  date: string;
  title: string;
  location: string;
  kind: 'Événement' | 'Projet prioritaire';
}

export interface TerritorialShowcaseData {
  unitId: string;
  levelLabel: string;
  heroTitle: string;
  slogan: string;
  coverImage: string;
  authorityTitle: string;
  authorityMessage: string;
  editorialOverview: string;
  kpis: ShowcaseKpi[];
  news: ShowcaseNewsItem[];
  services: ShowcaseServiceItem[];
  actors: ShowcaseActorItem[];
  agendaAndProjects: ShowcaseEventItem[];
  customized?: boolean;
  updatedAt?: string;
}

export const SHOWCASE_GALLERY_IMAGES: Array<{ label: string; url: string }> = [
  { label: 'Plateau de Danyi (Montagnes & Cascades)', url: '/images/danyi-hero-plateau.jpg' },
  { label: 'Village traditionnel & Terroir', url: '/images/danyi-village.jpg' },
  { label: 'Marché local & Commerce vivant', url: '/images/danyi-marche.jpg' },
  { label: 'Chantier & Infrastructures terrain', url: '/images/chantier-danyi-wetrope.jpg' },
  { label: 'École & Éducation rurale', url: '/images/epp-danyi-wetrope.jpg' },
  { label: 'Région des Plateaux', url: '/images/region-plateaux.jpg' },
  { label: 'Littoral & Grand Lomé (DAGL)', url: '/images/region-maritime.jpg' },
  { label: 'Région de la Kara', url: '/images/region-kara.jpg' },
];

function defaultCoverForUnit(unit: AdministrativeUnit): string {
  if (unit.id === 'tg-dagl' || unit.id.startsWith('tg-golfe') || unit.id.startsWith('tg-agoe') || unit.id === 'tg-lome' || unit.id === 'tg-maritime') {
    return '/images/region-maritime.jpg';
  }
  if (unit.id === 'tg-kara') return '/images/region-kara.jpg';
  if (unit.id === 'tg-plateaux') return '/images/region-plateaux.jpg';
  if (unit.levelCode === 'village') return '/images/danyi-village.jpg';
  if (unit.levelCode === 'city') return '/images/danyi-marche.jpg';
  return '/images/danyi-hero-plateau.jpg';
}

export function buildDefaultShowcase(unit: AdministrativeUnit, childrenCount: number): TerritorialShowcaseData {
  const n = unit.name;
  const chef = unit.chefLieu || n;
  const pop = unit.population ? `${unit.population.toLocaleString('fr-FR')} hab.` : 'Recensement en cours';
  const area = unit.areaKm2 ? `${unit.areaKm2.toLocaleString('fr-FR')} km²` : 'Périmètre géo-référencé';
  const cover = defaultCoverForUnit(unit);
  const lvl = unit.levelCode;

  if (lvl === 'continent') {
    return {
      unitId: unit.id,
      levelLabel: 'Portail Continental Souverain',
      heroTitle: `${n} — Infrastructure Numérique Panafricaine`,
      slogan: 'Interconnecter les territoires, accélérer la ZLECAf et rendre visible chaque localité africaine.',
      coverImage: cover,
      authorityTitle: 'Direction Panafricaine NENYO · HorizonXpert',
      authorityMessage:
        'NENYO fédère les portails nationaux, sous-régionaux et locaux autour de données territoriales sourcées, de 12 marketplaces métiers et d’un observatoire de développement vérifiable.',
      editorialOverview: unit.summary,
      kpis: [
        { id: 'k1', label: 'Sous-régions fédérées', value: '5 zones', note: 'Ouest, Centre, Est, Australe, Nord' },
        { id: 'k2', label: 'Pays pilotes configurés', value: '4+ pays', note: 'Togo pilote actif · Expansion CEDEAO' },
        { id: 'k3', label: 'Marketplaces intégrées', value: '12 marchés', note: 'B2B, Agri, Services, Foncier, Tourisme' },
        { id: 'k4', label: 'Standard de confiance', value: 'KYB / QR', note: 'Traçabilité territoriale & Open Data' },
      ],
      news: [
        {
          id: 'n1',
          category: 'ZLECAf & Commerce',
          title: 'Ouverture de la Trade Room B2B transfrontalière sur le corridor Afrique de l’Ouest',
          date: 'Décembre 2026',
          summary: 'Les coopératives et PME vérifiées publient désormais leurs lots exportables avec factures proforma et logistique intégrée.',
        },
        {
          id: 'n2',
          category: 'Territoires Pilotes',
          title: 'La Préfecture de Danyi (55 villages) et le DAGL (13 communes) en vitrine opérationnelle',
          date: 'Décembre 2026',
          summary: 'Déploiement complet de l’architecture fédérée du village jusqu’au niveau métropolitain et national.',
        },
        {
          id: 'n3',
          category: 'Open Data',
          title: 'Publication du référentiel ouvert des collectivités et infrastructures vérifiées',
          date: 'Novembre 2026',
          summary: 'Exports CSV et JSON accessibles aux bailleurs, ONG, chercheurs et investisseurs institutionnels.',
        },
      ],
      services: [
        { id: 's1', title: 'Sourcing & Trade Room ZLECAf', schedule: '24h/24 · En ligne', channel: 'NENYO B2B & Agri', description: 'Mise en relation directe entre acheteurs internationaux, diaspora et producteurs vérifiés.' },
        { id: 's2', title: 'Data Room Investisseurs & Bailleurs', schedule: 'Sur accréditation', channel: 'NENYO Control', description: 'Dossiers projets documentés par jalons avec preuves terrain géolocalisées.' },
        { id: 's3', title: 'Déploiement Pack Pays Souverain', schedule: 'Onboarding dédié', channel: 'HorizonXpert', description: 'Intégration d’un nouveau pays avec sa propre hiérarchie administrative, ses langues et ses devises.' },
      ],
      actors: [
        { id: 'a1', type: 'Opérateur Infrastructure', name: 'HorizonXpert', specialty: 'Architecture fédérée & gouvernance NENYO', verified: true },
        { id: 'a2', type: 'Territoire Pilote', name: 'Préfecture de Danyi (Togo)', specialty: 'Modèle rural intégré (55 villages, 6 cantons, 2 communes)', verified: true },
        { id: 'a3', type: 'Métropole Pilote', name: 'District Autonome du Grand Lomé', specialty: 'Plateforme métropolitaine (13 communes, 9 apps)', verified: true },
      ],
      agendaAndProjects: [
        { id: 'e1', date: 'Q1 2027', title: 'Sommet des Territoires Connectés d’Afrique de l’Ouest', location: 'Lomé & Danyi (Hybride)', kind: 'Événement' },
        { id: 'e2', date: 'En cours', title: 'Programme d’interconnexion de 100 communes pilotes CEDEAO', location: 'Togo · Bénin · Ghana · Sénégal', kind: 'Projet prioritaire' },
      ],
    };
  }

  if (lvl === 'subregion' || lvl === 'country') {
    return {
      unitId: unit.id,
      levelLabel: lvl === 'country' ? `Portail National · ${n}` : `Portail Sous-Régional · ${n}`,
      heroTitle: `${n} — Écosystème Territorial & Économique`,
      slogan: lvl === 'country'
        ? `Relier chaque région, préfecture, commune, canton et village de ${n} sur une infrastructure moderne.`
        : 'Fluidifier les corridors commerciaux, la logistique agricole et la coopération inter-États.',
      coverImage: cover,
      authorityTitle: lvl === 'country' ? `Coordination Nationale NENYO ${n}` : `Coordination Régionale ${n}`,
      authorityMessage: `Cet espace centralise les portails territoriaux autonomes, les filières économiques prioritaires et l’observatoire vérifié de ${n}.`,
      editorialOverview: unit.summary,
      kpis: [
        { id: 'k1', label: 'Entités fédérées', value: `${childrenCount || 5} pôles`, note: 'Navigation directe par sous-site' },
        { id: 'k2', label: 'Population couverte', value: pop, note: 'Données démographiques officielles' },
        { id: 'k3', label: 'Superficie', value: area, note: 'Cartographie territoriale SIG' },
        { id: 'k4', label: 'Filières actives', value: '12 marchés', note: 'Commerce B2B, Agri & Services' },
      ],
      news: [
        {
          id: 'n1',
          category: 'Déploiement',
          title: `Mise en ligne des portails territoriaux structurés pour ${n}`,
          date: 'Décembre 2026',
          summary: 'Chaque collectivité dispose désormais de sa vitrine modifiable, de ses services et de ses indicateurs.',
        },
        {
          id: 'n2',
          category: 'Économie',
          title: 'Lancement de la bourse agricole et des corridors logistiques vérifiés',
          date: 'Décembre 2026',
          summary: 'Connexion directe entre bassins de production ruraux, grossistes urbains et acheteurs diaspora.',
        },
      ],
      services: [
        { id: 's1', title: 'Annuaire national des collectivités', schedule: 'Accès permanent', channel: 'Portail public', description: 'Exploration hiérarchique complète jusqu’au village avec URL directe partageable.' },
        { id: 's2', title: 'Portail d’investissement territorial', schedule: 'Continu', channel: 'NENYO Invest', description: 'Projets communaux et régionaux qualifiés avec suivi d’impact transparent.' },
        { id: 's3', title: 'Guichet d’accréditation KYB entreprises', schedule: 'Sous 48h ouvrées', channel: 'NENYO Control', description: 'Vérification RCCM / NIF des fournisseurs et coopératives.' },
      ],
      actors: [
        { id: 'a1', type: 'Pôle Pilote Rural', name: 'Préfecture de Danyi', specialty: 'Café, cacao, écotourisme & 55 villages connectés', verified: true },
        { id: 'a2', type: 'Pôle Métropolitain', name: 'DAGL Grand Lomé', specialty: 'Hub portuaire, services urbains & 13 communes', verified: true },
      ],
      agendaAndProjects: [
        { id: 'e1', date: 'Février 2027', title: `Forum Investir dans les Territoires — ${n}`, location: chef, kind: 'Événement' },
        { id: 'e2', date: 'En cours', title: 'Numérisation des registres d’infrastructures locales', location: n, kind: 'Projet prioritaire' },
      ],
    };
  }

  if (lvl === 'district') {
    return {
      unitId: unit.id,
      levelLabel: 'Plateforme Métropolitaine Autonome (13 Communes)',
      heroTitle: `${n} — Métropole Connectée`,
      slogan: 'Piloter les 13 communes du Grand Lomé : urbanisme, salubrité, mobilité, économie et services citoyens.',
      coverImage: '/images/region-maritime.jpg',
      authorityTitle: 'Gouvernance Métropolitaine · DAGL',
      authorityMessage:
        'La vitrine du District Autonome du Grand Lomé fédère les 7 communes du Golfe et les 6 communes d’Agoè-Nyivé autour de 9 applications métropolitaines opérationnelles.',
      editorialOverview: unit.summary,
      kpis: [
        { id: 'k1', label: 'Communes fédérées', value: '13 communes', note: 'Golfe 1–7 & Agoè-Nyivé 1–6' },
        { id: 'k2', label: 'Population métropolitaine', value: pop, note: 'Source INSEED RGPH-5' },
        { id: 'k3', label: 'Applications urbaines', value: '9 apps', note: 'Clean Lomé, Mobility, Urbanisme 360…' },
        { id: 'k4', label: 'Guichet citoyen', value: 'Actif 24/7', note: 'Routage GPS vers la commune' },
      ],
      news: [
        {
          id: 'n1',
          category: 'Clean Lomé',
          title: 'Cartographie collaborative des points de collecte et suivi des tournées d’assainissement',
          date: 'Décembre 2026',
          summary: 'Les signalements citoyens géolocalisés sont routés vers les services techniques de la commune concernée.',
        },
        {
          id: 'n2',
          category: 'Économie & Port',
          title: 'Connexion directe des grossistes de Lomé aux coopératives des Plateaux et de Danyi',
          date: 'Décembre 2026',
          summary: 'Réduction des intermédiaires grâce à NENYO Agri et aux navettes fret NENYO Logistics.',
        },
      ],
      services: [
        { id: 's1', title: 'Citizen Desk Métropolitain', schedule: '24h/24 · En ligne', channel: 'Signalement GPS', description: 'Déclarer un problème de voirie, d’éclairage, de caniveau ou de déchets avec photo.' },
        { id: 's2', title: 'Observatoire Économique & Marchés', schedule: 'Continu', channel: 'NENYO Markets', description: 'Annuaire des entreprises, artisans et grossistes des 13 communes.' },
        { id: 's3', title: 'Mobility & Risk Monitor', schedule: 'Temps réel', channel: 'Alertes urbaines', description: 'Suivi des axes inondables, travaux routiers et alertes météo côtières.' },
      ],
      actors: [
        { id: 'a1', type: 'Pôle Urbain', name: 'Communes du Golfe (1 à 7)', specialty: 'Centre économique, littoral, port et services', verified: true },
        { id: 'a2', type: 'Pôle Urbain', name: 'Communes d’Agoè-Nyivé (1 à 6)', specialty: 'Zone d’expansion résidentielle, logistique et marchés', verified: true },
        { id: 'a3', type: 'Commerce B2B', name: 'Opérateurs & Grossistes Grand Lomé', specialty: 'Approvisionnement national et export', verified: true },
      ],
      agendaAndProjects: [
        { id: 'e1', date: 'En cours', title: 'Programme Clean Lomé & drainage pluvial participatif', location: 'Grand Lomé (13 communes)', kind: 'Projet prioritaire' },
        { id: 'e2', date: 'Mars 2027', title: 'Assises de la Mobilité & de l’Urbanisme Durable', location: 'Lomé', kind: 'Événement' },
      ],
    };
  }

  if (lvl === 'region' || lvl === 'prefecture') {
    return {
      unitId: unit.id,
      levelLabel: lvl === 'prefecture' ? 'Portail Préfectoral Autonome' : 'Portail Régional Autonome',
      heroTitle: `${n} — Vitrine Territoriale & Développement`,
      slogan:
        unit.id === 'tg-danyi'
          ? 'Territoire pilote NENYO : 2 communes, 2 villes, 6 cantons et 55 villages unis par le numérique.'
          : `Coordonner les communes, valoriser les filières économiques et suivre les projets de ${n}.`,
      coverImage: cover,
      authorityTitle: lvl === 'prefecture' ? `Coordination Préfectorale · ${chef}` : `Observatoire Régional · ${chef}`,
      authorityMessage: `Bienvenue sur la vitrine officielle administrable de ${n}. Retrouvez l’ensemble des collectivités rattachées, les opportunités d’investissement, les services publics et l’actualité du territoire.`,
      editorialOverview: unit.summary,
      kpis: [
        { id: 'k1', label: 'Chef-lieu', value: chef, note: 'Pôle administratif & services' },
        { id: 'k2', label: 'Population', value: pop, note: 'Référentiel officiel' },
        { id: 'k3', label: 'Subdivisions directes', value: `${childrenCount || 2} entités`, note: 'Portails interconnectés' },
        { id: 'k4', label: 'Superficie', value: area, note: 'Territoire cartographié' },
      ],
      news: [
        {
          id: 'n1',
          category: 'Gouvernance & Projets',
          title: `Table ronde intercommunale sur les infrastructures prioritaires de ${n}`,
          date: 'Décembre 2026',
          summary: 'Recensement consolidé des besoins en écoles, forages solaires, pistes rurales et centres de santé.',
        },
        {
          id: 'n2',
          category: 'Filières & Économie',
          title: `Valorisation des producteurs et coopératives de ${n} sur NENYO Agri`,
          date: 'Décembre 2026',
          summary: 'Mise en ligne des lots tracés et accès direct aux acheteurs de Lomé et de la diaspora.',
        },
        {
          id: 'n3',
          category: 'Tourisme & Terroir',
          title: `Promotion des circuits écotouristiques et du patrimoine culturel ${formatDeTerritory(n)}`,
          date: 'Novembre 2026',
          summary: 'Réservation directe des guides locaux, hébergements et découvertes gastronomiques.',
        },
      ],
      services: [
        { id: 's1', title: 'Coordination des projets intercommunaux', schedule: 'Lun – Ven · 08h–17h', channel: 'Back-office territorial', description: 'Suivi consolidé des chantiers, validations et rapports d’avancement.' },
        { id: 's2', title: 'Guichet Investisseurs & Diaspora', schedule: 'Sur rendez-vous / En ligne', channel: 'NENYO Invest', description: 'Présentation des opportunités foncières, agro-industrielles et énergétiques.' },
        { id: 's3', title: 'Alertes Météo, Routes & Sécurité', schedule: '24h/24', channel: 'Diffusion locale', description: 'Informations terrain sur l’état des pistes, pluies et avis publics.' },
      ],
      actors: [
        { id: 'a1', type: 'Coopératives', name: `Union des Producteurs ${formatDeTerritory(n)}`, specialty: 'Café, cacao, vivriers & transformation locale', verified: true },
        { id: 'a2', type: 'Tourisme', name: `Office & Guides de ${chef}`, specialty: 'Circuits nature, patrimoine et accueil visiteurs', verified: true },
        { id: 'a3', type: 'Transport', name: `Corridor Fret ${chef} ↔ Lomé`, specialty: 'Navettes colis et évacuation des récoltes', verified: true },
      ],
      agendaAndProjects: [
        { id: 'e1', date: 'En cours', title: `Programme d’équipement solaire et hydraulique ${formatDeTerritory(n)}`, location: n, kind: 'Projet prioritaire' },
        { id: 'e2', date: 'Janvier 2027', title: `Forum Économique & Diaspora ${formatDeTerritory(n)}`, location: chef, kind: 'Événement' },
      ],
    };
  }

  if (lvl === 'commune') {
    return {
      unitId: unit.id,
      levelLabel: 'Portail Communal Autonome',
      heroTitle: `${n} — Services Municipaux & Vie Locale`,
      slogan: `Une mairie proche des citoyens : démarches simplifiées, marchés dynamiques et projets suivis en transparence.`,
      coverImage: cover,
      authorityTitle: `Mairie & Conseil Municipal · ${n}`,
      authorityMessage: `La vitrine numérique de ${n} rassemble les services communaux, les cantons et localités rattachés, l’annuaire des artisans et le suivi des projets locaux.`,
      editorialOverview: unit.summary,
      kpis: [
        { id: 'k1', label: 'Chef-lieu communal', value: chef, note: 'Hôtel de ville & guichet' },
        { id: 'k2', label: 'Population', value: pop, note: 'Estimation officielle' },
        { id: 'k3', label: 'Localités rattachées', value: `${childrenCount || 3} zones`, note: 'Cantons, villes & villages' },
        { id: 'k4', label: 'Services en ligne', value: 'Pré-demandes', note: 'Orientation & réclamations' },
      ],
      news: [
        {
          id: 'n1',
          category: 'Vie Municipale',
          title: `Ouverture du cahier de besoins participatif 2027 pour ${n}`,
          date: 'Décembre 2026',
          summary: 'Les habitants, CVD et associations peuvent soumettre leurs priorités d’aménagement en ligne.',
        },
        {
          id: 'n2',
          category: 'Marchés & Artisans',
          title: `Recensement numérique des commerçants et prestataires de ${n}`,
          date: 'Décembre 2026',
          summary: 'Création gratuite des fiches artisans vérifiées sur NENYO Services et NENYO Market.',
        },
      ],
      services: [
        { id: 's1', title: 'Pré-demande administrative & orientation', schedule: 'Lun – Ven · 07h30–16h', channel: 'Guichet E-Gov (hors état civil officiel)', description: 'Préparation des dossiers, prise de rendez-vous et suivi de traitement en mairie.' },
        { id: 's2', title: 'Signalement voirie, eau & éclairage', schedule: '24h/24 · Photo GPS', channel: 'Citizen Desk', description: 'Signaler une panne de forage, une piste dégradée ou un besoin d’assainissement.' },
        { id: 's3', title: 'Appels d’offres & marchés communaux', schedule: 'Publication continue', channel: 'NENYO Opportunities', description: 'Accès transparent aux consultations locales pour les PME et artisans.' },
      ],
      actors: [
        { id: 'a1', type: 'Commerce', name: `Marché central de ${chef}`, specialty: 'Produits vivriers, artisanat et approvisionnement', verified: true },
        { id: 'a2', type: 'Services', name: `Collectif Artisans & Techniciens de ${n}`, specialty: 'Maçonnerie, solaire, plomberie, mécanique', verified: true },
      ],
      agendaAndProjects: [
        { id: 'e1', date: 'En cours', title: `Réhabilitation des écoles et points d’eau de ${n}`, location: n, kind: 'Projet prioritaire' },
        { id: 'e2', date: 'Février 2027', title: `Session publique du budget participatif — ${n}`, location: chef, kind: 'Événement' },
      ],
    };
  }

  if (lvl === 'canton') {
    return {
      unitId: unit.id,
      levelLabel: 'Portail Cantonal & Chefferie Traditionnelle',
      heroTitle: `${n} — Patrimoine, Villages & Cohésion`,
      slogan: `Préserver la mémoire cantonale, fédérer les villages rattachés et porter les initiatives communautaires.`,
      coverImage: cover,
      authorityTitle: `Chefferie Traditionnelle & Conseil Cantonal · ${n}`,
      authorityMessage: `Cette vitrine met en lumière l’histoire du ${n}, les villages qui le composent, son patrimoine culturel, ses coopératives et les projets soutenus par la diaspora.`,
      editorialOverview: unit.summary,
      kpis: [
        { id: 'k1', label: 'Villages rattachés', value: `${childrenCount || 6} villages`, note: 'Vitrines villageoises liées' },
        { id: 'k2', label: 'Siège cantonal', value: chef, note: 'Chefferie & réunions' },
        { id: 'k3', label: 'Patrimoine', value: 'Actif', note: 'Archives, contes & fêtes' },
        { id: 'k4', label: 'Diaspora', value: 'Connectée', note: 'Solidarité & projets vérifiés' },
      ],
      news: [
        {
          id: 'n1',
          category: 'Patrimoine & Culture',
          title: `Collecte de la mémoire orale et des récits fondateurs du ${n}`,
          date: 'Décembre 2026',
          summary: 'Documentation numérique de l’histoire des lignages, sites sacrés et traditions locales.',
        },
        {
          id: 'n2',
          category: 'Développement',
          title: `Réunion de coordination des CVD des villages du ${n}`,
          date: 'Décembre 2026',
          summary: 'Priorisation des projets d’adduction d’eau, de pistes agricoles et d’équipement scolaire.',
        },
      ],
      services: [
        { id: 's1', title: 'Médiation & Conseil des Anciens', schedule: 'Sur convocation / Permanence', channel: 'Chefferie cantonale', description: 'Conciliation communautaire, gestion foncière coutumière et cohésion sociale.' },
        { id: 's2', title: 'Registre du Patrimoine Cantonal', schedule: 'Accès ouvert', channel: 'NENYO Knowledge', description: 'Valorisation des sites historiques, fêtes traditionnelles et savoir-faire.' },
        { id: 's3', title: 'Relais Projets Villages ↔ Commune', schedule: 'Continu', channel: 'Back-office cantonal', description: 'Validation des besoins exprimés par chaque village avant transmission.' },
      ],
      actors: [
        { id: 'a1', type: 'Agriculture', name: `Coopératives Agricoles du ${n}`, specialty: 'Café de montagne, cacao, miel & cultures vivrières', verified: true },
        { id: 'a2', type: 'Communauté', name: `Association des Ressortissants & Diaspora du ${n}`, specialty: 'Appui scolaire, santé et infrastructures', verified: true },
      ],
      agendaAndProjects: [
        { id: 'e1', date: 'Août 2027', title: `Fête traditionnelle & retrouvailles communautaires — ${n}`, location: chef, kind: 'Événement' },
        { id: 'e2', date: 'En cours', title: `Désenclavement des pistes agricoles du ${n}`, location: n, kind: 'Projet prioritaire' },
      ],
    };
  }

  if (lvl === 'city') {
    return {
      unitId: unit.id,
      levelLabel: 'Portail Urbain & Pôle Économique',
      heroTitle: `${n} — Ville, Commerces & Services`,
      slogan: `Centre urbain vivant : marchés, hébergements, transports, artisans vérifiés et vie culturelle.`,
      coverImage: '/images/danyi-marche.jpg',
      authorityTitle: `Coordination Urbaine & Commerces · ${n}`,
      authorityMessage: `Découvrez les commerces, marchés hebdomadaires, hébergements, gares de transport et services essentiels de ${n}.`,
      editorialOverview: unit.summary,
      kpis: [
        { id: 'k1', label: 'Statut', value: 'Pôle urbain', note: 'Services & commerce central' },
        { id: 'k2', label: 'Jours de marché', value: 'Hebdomadaire', note: 'Affluence inter-villages' },
        { id: 'k3', label: 'Connectivité', value: 'Navettes', note: 'Liaisons Kpalimé & Lomé' },
        { id: 'k4', label: 'Offres locales', value: '12 marchés', note: 'Artisans, auberges, fret' },
      ],
      news: [
        {
          id: 'n1',
          category: 'Commerce Urbain',
          title: `Dynamisation du marché de ${n} et mise en ligne des boutiques locales`,
          date: 'Décembre 2026',
          summary: 'Les commerçants et restaurateurs de la ville sont désormais référencés avec contact direct.',
        },
        {
          id: 'n2',
          category: 'Mobilité',
          title: `Horaires consolidés des navettes passagers et colis au départ de ${n}`,
          date: 'Décembre 2026',
          summary: 'Traçabilité des départs vers Kpalimé, Atakpamé et le Grand Lomé via NENYO Logistics.',
        },
      ],
      services: [
        { id: 's1', title: 'Annuaire des Commerces, Pharmacies & Services', schedule: '7j/7', channel: 'Portail ville', description: 'Trouver rapidement un prestataire, une auberge, un point Mobile Money ou un réparateur.' },
        { id: 's2', title: 'Gare & Navettes Fret / Passagers', schedule: 'Départs quotidiens', channel: 'NENYO Logistics', description: 'Réservation de transport colis agricoles et déplacements interurbains.' },
        { id: 's3', title: 'Accueil Visiteurs & Écotourisme', schedule: 'Sur réservation', channel: 'NENYO Tourism', description: 'Guides locaux, restauration terroir et circuits découverte aux alentours.' },
      ],
      actors: [
        { id: 'a1', type: 'Marché', name: `Grand Marché de ${n}`, specialty: 'Vivriers, café-cacao, tissus et quincaillerie', verified: true },
        { id: 'a2', type: 'Accueil', name: `Auberges & Restaurants de ${n}`, specialty: 'Hébergement voyageurs, ONG et diaspora', verified: true },
      ],
      agendaAndProjects: [
        { id: 'e1', date: 'En cours', title: `Éclairage public solaire & modernisation du marché de ${n}`, location: n, kind: 'Projet prioritaire' },
        { id: 'e2', date: 'Chaque semaine', title: `Grand jour de marché et bourse aux producteurs de ${n}`, location: n, kind: 'Événement' },
      ],
    };
  }

  // Niveau Village (tous les 55 villages de Danyi et tout autre village africain)
  return {
    unitId: unit.id,
    levelLabel: 'Vitrine Villageoise Autonome',
    heroTitle: `${n} — Village Connecté & Solidaire`,
    slogan: `Donner à ${n} sa voix numérique : infrastructures suivies, récoltes valorisées et diaspora mobilisée.`,
    coverImage: '/images/danyi-village.jpg',
    authorityTitle: `Chefferie de Village & CVD · ${n}`,
    authorityMessage: `Bienvenue sur la vitrine officielle du village de ${n}. Ce portail permet aux habitants, aux jeunes et à la diaspora de suivre les projets locaux, les infrastructures et les produits du terroir en toute transparence.`,
    editorialOverview: unit.summary,
    kpis: [
      { id: 'k1', label: 'Gouvernance locale', value: 'Chef & CVD', note: 'Comité Villageois de Développement' },
      { id: 'k2', label: 'Infrastructures', value: 'Suivies', note: 'École, point d’eau, piste, santé' },
      { id: 'k3', label: 'Terroir & Récoltes', value: 'Actif', note: 'Vente directe sur NENYO Agri' },
      { id: 'k4', label: 'Lien Diaspora', value: 'Direct', note: 'Projets vérifiés avec preuves' },
    ],
    news: [
      {
        id: 'n1',
        category: 'Vie du Village',
        title: `Lancement de la vitrine numérique officielle du village de ${n}`,
        date: 'Décembre 2026',
        summary: 'Le CVD et les représentants locaux peuvent désormais publier actualités, besoins prioritaires et preuves de chantiers.',
      },
      {
        id: 'n2',
        category: 'Production Locale',
        title: `Mise en valeur des récoltes et savoir-faire agricoles de ${n}`,
        date: 'Décembre 2026',
        summary: 'Les producteurs du village disposent d’un accès direct aux acheteurs sans intermédiaires opaques.',
      },
    ],
    services: [
      { id: 's1', title: 'Cahier de Besoins du Village', schedule: 'Permanent · Hors-ligne OK', channel: 'CVD & Citoyens', description: 'Exprimer un besoin urgent (forage, toiture d’école, piste, lampadaire solaire) avec photo.' },
      { id: 's2', title: 'RadioReporter Local', schedule: 'Continu', channel: 'Information locale', description: 'Annonces communautaires, travaux collectifs, avis de réunions et alertes météo.' },
      { id: 's3', title: 'Relais Diaspora & Projets', schedule: 'Transparent', channel: 'NENYO Projects', description: 'Suivi étape par étape des contributions avec factures et photos horodatées.' },
    ],
    actors: [
      { id: 'a1', type: 'Développement', name: `Comité Villageois de Développement (CVD) de ${n}`, specialty: 'Coordination des travaux communautaires et projets', verified: true },
      { id: 'a2', type: 'Agriculture', name: `Groupement des Producteurs de ${n}`, specialty: 'Café, cacao, manioc, maïs, miel & maraîchage', verified: true },
      { id: 'a3', type: 'Jeunesse & Femmes', name: `Associations Communautaires de ${n}`, specialty: 'Entraide, transformation agricole et vie culturelle', verified: true },
    ],
    agendaAndProjects: [
      { id: 'e1', date: 'En cours', title: `Inventaire participatif des infrastructures (école, eau, piste) de ${n}`, location: n, kind: 'Projet prioritaire' },
      { id: 'e2', date: 'Prochain mois', title: `Assemblée villageoise & point diaspora de ${n}`, location: `Place publique de ${n}`, kind: 'Événement' },
    ],
  };
}
